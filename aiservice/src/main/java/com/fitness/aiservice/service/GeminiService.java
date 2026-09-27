package com.fitness.aiservice.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class GeminiService {

    private final WebClient webClient;

    @Value("${gemini.api.url}")
    private String geminiUrl;

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    public String getAnswer(String question) {

        Map<String, Object> requestBody = Map.of(
                "model", "gemini-2.5-flash",
                "input", question
        );

        log.info("Sending request to Gemini API...");

        try {

            return webClient.post()
                    .uri(geminiUrl)
                    .header("x-goog-api-key", geminiApiKey)
                    .header("Api-Revision", "2026-05-20")
                    .header("Content-Type", "application/json")
                    .bodyValue(requestBody)
                    .retrieve()
                    .onStatus(
                            status -> status.isError(),
                            response -> response.bodyToMono(String.class)
                                    .map(errorBody -> {
                                        log.error(
                                                "Gemini API Error. Status: {}, Body: {}",
                                                response.statusCode(),
                                                errorBody
                                        );

                                        return new RuntimeException(
                                                "Gemini API Error: "
                                                        + response.statusCode()
                                                        + " - "
                                                        + errorBody
                                        );
                                    })
                    )
                    .bodyToMono(String.class)
                    .block();

        } catch (Exception e) {

            log.error("Error while calling Gemini API: {}", e.getMessage(), e);

            throw new RuntimeException(
                    "Failed to get response from Gemini API",
                    e
            );
        }
    }
}