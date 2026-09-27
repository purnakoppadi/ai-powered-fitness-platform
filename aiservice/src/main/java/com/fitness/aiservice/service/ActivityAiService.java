package com.fitness.aiservice.service;

import com.fitness.aiservice.Activity;
import com.fitness.aiservice.model.Recommendation;
import com.fitness.aiservice.repository.RecommendationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.ArrayList;
import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class ActivityAiService {

    private final GeminiService geminiService;
    private final RecommendationRepository recommendationRepository;


    // ============================================================
    // 1. Generate Recommendation
    // ============================================================

    public Recommendation generateRecommendation(Activity activity) {

        String prompt = createPromptForActivity(activity);

        String aiResponse = geminiService.getAnswer(prompt);

        log.info("AI response received successfully");

        return processAiResponse(activity, aiResponse);
    }


    // ============================================================
    // 2. Create Prompt
    // ============================================================

    private String createPromptForActivity(Activity activity) {

        return String.format("""
                
                Analyze this fitness activity and provide detailed recommendations.
                
                Return ONLY valid JSON.
                Do not add markdown.
                Do not add ```json.
                Do not add any text outside the JSON object.
                
                Use EXACTLY this JSON structure:
                
                {
                  "analysis": {
                    "overall": "Overall analysis here",
                    "pace": "Pace analysis here",
                    "heartRate": "Heart rate analysis here",
                    "caloriesBurned": "Calories analysis here"
                  },
                  "improvements": [
                    {
                      "area": "Area name",
                      "recommendation": "Detailed recommendation"
                    }
                  ],
                  "suggestions": [
                    {
                      "workout": "Workout name",
                      "description": "Detailed workout description"
                    }
                  ],
                  "safety": [
                    "Safety point 1",
                    "Safety point 2"
                  ]
                }
                
                Activity Type: %s
                Duration: %d minutes
                Calories Burned: %d
                Additional Metrics: %s
                
                Analyze the activity focusing on:
                - Overall performance
                - Pace
                - Heart rate
                - Calories burned
                - Areas for improvement
                - Next workout suggestions
                - Safety recommendations
                
                Make sure the response is valid JSON.
                """,
                activity.getType(),
                activity.getDuration(),
                activity.getCaloriesBurned(),
                activity.getAdditionMetrics()
        );
    }


    // ============================================================
    // 3. Process AI Response
    // ============================================================

    private Recommendation processAiResponse(
            Activity activity,
            String aiResponse) {

        try {

            ObjectMapper mapper = new ObjectMapper();

            /*
             * Gemini Interactions API returns an envelope.
             *
             * We need:
             *
             * steps
             *   -> model_output
             *      -> content
             *         -> text
             */

            JsonNode rootNode = mapper.readTree(aiResponse);

            String jsonContent = extractModelOutput(rootNode);

            log.info("Parsed JSON response from AI successfully");


            // Remove markdown if Gemini happens to return it
            jsonContent = cleanJsonResponse(jsonContent);


            // Parse the actual recommendation JSON
            JsonNode recommendationNode =
                    mapper.readTree(jsonContent);


            // ----------------------------------------------------
            // Extract Analysis
            // ----------------------------------------------------

            JsonNode analysisNode =
                    recommendationNode.path("analysis");

            Recommendation.Analysis analysis =
                    Recommendation.Analysis.builder()
                            .overall(
                                    analysisNode
                                            .path("overall")
                                            .asText()
                            )
                            .pace(
                                    analysisNode
                                            .path("pace")
                                            .asText()
                            )
                            .heartRate(
                                    analysisNode
                                            .path("heartRate")
                                            .asText()
                            )
                            .caloriesBurned(
                                    analysisNode
                                            .path("caloriesBurned")
                                            .asText()
                            )
                            .build();


            // ----------------------------------------------------
            // Extract Improvements
            // ----------------------------------------------------

            List<Recommendation.Improvement> improvements =
                    extractImprovements(
                            recommendationNode.path("improvements")
                    );


            // ----------------------------------------------------
            // Extract Suggestions
            // ----------------------------------------------------

            List<Recommendation.Suggestion> suggestions =
                    extractSuggestions(
                            recommendationNode.path("suggestions")
                    );


            // ----------------------------------------------------
            // Extract Safety
            // ----------------------------------------------------

            List<String> safety =
                    extractSafety(
                            recommendationNode.path("safety")
                    );


            // ----------------------------------------------------
            // Create Recommendation Object
            // ----------------------------------------------------

            Recommendation recommendation =
                    Recommendation.builder()
                            .activityId(activity.getId())
                            .userId(activity.getUserId())
                            .activityType(activity.getType())
                            .analysis(analysis)
                            .improvements(improvements)
                            .suggestions(suggestions)
                            .safety(safety)
                            .build();


            // ----------------------------------------------------
            // Save to MongoDB
            // ----------------------------------------------------

            Recommendation savedRecommendation =
                    recommendationRepository.save(recommendation);

            log.info(
                    "Recommendation saved successfully. ID: {}",
                    savedRecommendation.getId()
            );

            return savedRecommendation;

        } catch (Exception e) {

            log.error(
                    "Error while processing AI response",
                    e
            );

            throw new RuntimeException(
                    "Failed to process AI recommendation",
                    e
            );
        }
    }


    // ============================================================
    // 4. Extract Gemini Model Output
    // ============================================================

    private String extractModelOutput(JsonNode rootNode) {

        JsonNode steps = rootNode.path("steps");

        if (!steps.isArray()) {
            throw new RuntimeException(
                    "Gemini response does not contain steps"
            );
        }

        for (JsonNode step : steps) {

            if ("model_output".equals(
                    step.path("type").asText()
            )) {

                JsonNode content = step.path("content");

                if (!content.isArray()) {
                    continue;
                }

                for (JsonNode contentNode : content) {

                    if ("text".equals(
                            contentNode.path("type").asText()
                    )) {

                        String text =
                                contentNode
                                        .path("text")
                                        .asText();

                        if (!text.isBlank()) {
                            return text;
                        }
                    }
                }
            }
        }

        throw new RuntimeException(
                "No model output text found in Gemini response"
        );
    }


    // ============================================================
    // 5. Clean JSON Response
    // ============================================================

    private String cleanJsonResponse(String jsonContent) {

        jsonContent = jsonContent.trim();

        if (jsonContent.startsWith("```json")) {

            jsonContent =
                    jsonContent.substring(7).trim();
        }

        if (jsonContent.startsWith("```")) {

            jsonContent =
                    jsonContent.substring(3).trim();
        }

        if (jsonContent.endsWith("```")) {

            jsonContent =
                    jsonContent.substring(
                            0,
                            jsonContent.length() - 3
                    ).trim();
        }

        return jsonContent;
    }


    // ============================================================
    // 6. Extract Improvements
    // ============================================================

    private List<Recommendation.Improvement> extractImprovements(
            JsonNode improvementsNode) {

        List<Recommendation.Improvement> improvements =
                new ArrayList<>();

        if (improvementsNode.isArray()) {

            improvementsNode.forEach(improvement -> {

                String area =
                        improvement
                                .path("area")
                                .asText();

                String recommendation =
                        improvement
                                .path("recommendation")
                                .asText();

                if (!area.isEmpty()
                        && !recommendation.isEmpty()) {

                    improvements.add(
                            Recommendation.Improvement
                                    .builder()
                                    .area(area)
                                    .recommendation(recommendation)
                                    .build()
                    );
                }
            });
        }

        return improvements;
    }


    // ============================================================
    // 7. Extract Suggestions
    // ============================================================

    private List<Recommendation.Suggestion> extractSuggestions(
            JsonNode suggestionsNode) {

        List<Recommendation.Suggestion> suggestions =
                new ArrayList<>();

        if (suggestionsNode.isArray()) {

            suggestionsNode.forEach(suggestion -> {

                String workout =
                        suggestion
                                .path("workout")
                                .asText();

                String description =
                        suggestion
                                .path("description")
                                .asText();

                if (!workout.isEmpty()
                        && !description.isEmpty()) {

                    suggestions.add(
                            Recommendation.Suggestion
                                    .builder()
                                    .workout(workout)
                                    .description(description)
                                    .build()
                    );
                }
            });
        }

        return suggestions;
    }


    // ============================================================
    // 8. Extract Safety
    // ============================================================

    private List<String> extractSafety(
            JsonNode safetyNode) {

        List<String> safety =
                new ArrayList<>();

        if (safetyNode.isArray()) {

            safetyNode.forEach(item -> {

                String safetyPoint =
                        item.asText();

                if (!safetyPoint.isEmpty()) {

                    safety.add(safetyPoint);
                }
            });
        }

        return safety;
    }
}