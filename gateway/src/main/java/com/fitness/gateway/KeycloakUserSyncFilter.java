package com.fitness.gateway;

import com.fitness.gateway.user.UserService;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilter;
import org.springframework.web.server.WebFilterChain;
import reactor.core.publisher.Mono;

@Component
@Slf4j
@RequiredArgsConstructor
public class KeycloakUserSyncFilter implements WebFilter {

    private final UserService userService;

    @Override
    public Mono<Void> filter(
            ServerWebExchange exchange,
            WebFilterChain chain) {

        String userId = exchange.getRequest()
                .getHeaders()
                .getFirst("X-User-Id");

        String token = exchange.getRequest()
                .getHeaders()
                .getFirst("Authorization");

        // No token -> continue request
        if (token == null || token.isBlank()) {
            return chain.filter(exchange);
        }

        // Extract user details from JWT
        RegisterRequest registerRequest = getUserDetails(token);

        // If JWT could not be parsed
        if (registerRequest == null) {
            log.error("Could not extract user details from token");
            return chain.filter(exchange);
        }

        // If X-User-Id is not present, use Keycloak subject
        final String finalUserId =
                userId != null
                        ? userId
                        : registerRequest.getKeycloakId();

        if (finalUserId == null || finalUserId.isBlank()) {
            log.error("User ID is missing");
            return chain.filter(exchange);
        }

        return userService.validateUser(finalUserId)
                .flatMap(exists -> {

                    if (!exists) {

                        log.info(
                                "User does not exist. Registering user: {}",
                                registerRequest.getEmail()
                        );

                        return userService
                                .registerUser(registerRequest)
                                .then();

                    }

                    log.info(
                            "User already exists. Skipping sync."
                    );

                    return Mono.empty();
                })
                .then(Mono.defer(() -> {

                    ServerHttpRequest mutatedRequest =
                            exchange.getRequest()
                                    .mutate()
                                    .header(
                                            "X-User-Id",
                                            finalUserId
                                    )
                                    .build();

                    return chain.filter(
                            exchange.mutate()
                                    .request(mutatedRequest)
                                    .build()
                    );
                }));
    }

    private RegisterRequest getUserDetails(String token) {

        try {

            String tokenWithoutBearer =
                    token.replaceFirst("(?i)^Bearer\\s+", "");

            SignedJWT signedJWT =
                    SignedJWT.parse(tokenWithoutBearer);

            JWTClaimsSet claims =
                    signedJWT.getJWTClaimsSet();

            RegisterRequest request =
                    new RegisterRequest();

            request.setEmail(
                    claims.getStringClaim("email")
            );

            request.setKeycloakId(
                    claims.getStringClaim("sub")
            );

            request.setPassword("dummy@123");

            request.setFirstName(
                    claims.getStringClaim("given_name")
            );

            request.setLastname(
                    claims.getStringClaim("family_name")
            );

            return request;

        } catch (Exception e) {

            log.error(
                    "Failed to extract user details from JWT",
                    e
            );

            return null;
        }
    }
}