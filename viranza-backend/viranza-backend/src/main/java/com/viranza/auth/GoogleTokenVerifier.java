package com.viranza.auth;

import com.viranza.exception.UnauthorizedException;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

/**
 * Verifies a Google ID token by calling Google's tokeninfo endpoint
 * and checks that it was issued for our client ID.
 *
 * For high-throughput production use, swap this out for the
 * google-api-client GoogleIdTokenVerifier (signature verification
 * via cached public keys) instead of a network call per login.
 */
@Component
public class GoogleTokenVerifier {

    @Value("${google.client-id}")
    private String googleClientId;

    private final RestClient restClient = RestClient.create("https://oauth2.googleapis.com");

    public GoogleUserInfo verify(String idToken) {
        TokenInfo info;
        try {
            info = restClient.get()
                    .uri("/tokeninfo?id_token={token}", idToken)
                    .retrieve()
                    .body(TokenInfo.class);
        } catch (Exception ex) {
            throw new UnauthorizedException("Invalid Google token");
        }

        if (info == null || !googleClientId.equals(info.aud())) {
            throw new UnauthorizedException("Google token was not issued for this application");
        }

        return new GoogleUserInfo(info.sub(), info.email(), info.name());
    }

    record TokenInfo(String sub, String email, String name, String aud) {}

    public record GoogleUserInfo(String googleId, String email, String name) {}
}
