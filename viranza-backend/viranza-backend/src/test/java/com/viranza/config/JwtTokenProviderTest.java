package com.viranza.config;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.*;

class JwtTokenProviderTest {

    private JwtTokenProvider provider;

    @BeforeEach
    void setUp() {
        JwtProperties props = new JwtProperties();
        props.setSecret("viranza_test_secret_key_at_least_256_bits_for_hmac_sha256_algorithm");
        props.setAccessTokenExpiration(900_000L);   // 15 min
        props.setRefreshTokenExpiration(604_800_000L); // 7 days
        provider = new JwtTokenProvider(props);
    }

    @Test
    void generateAccessToken_isValid() {
        String token = provider.generateAccessToken(1L, "user@viranza.com", List.of("ROLE_CUSTOMER"));
        assertThat(provider.isValid(token)).isTrue();
    }

    @Test
    void generateAccessToken_extractsEmail() {
        String token = provider.generateAccessToken(1L, "user@viranza.com", List.of("ROLE_CUSTOMER"));
        assertThat(provider.getEmail(token)).isEqualTo("user@viranza.com");
    }

    @Test
    void generateAccessToken_extractsUserId() {
        String token = provider.generateAccessToken(42L, "user@viranza.com", List.of());
        assertThat(provider.getUserId(token)).isEqualTo(42L);
    }

    @Test
    void generateAccessToken_extractsRoles() {
        List<String> roles = List.of("ROLE_ADMIN");
        String token = provider.generateAccessToken(1L, "admin@viranza.com", roles);
        assertThat(provider.getRoles(token)).containsExactlyElementsOf(roles);
    }

    @Test
    void invalidToken_isNotValid() {
        assertThat(provider.isValid("not.a.jwt")).isFalse();
    }

    @Test
    void expiredToken_isNotValid() {
        JwtProperties shortProps = new JwtProperties();
        shortProps.setSecret("viranza_test_secret_key_at_least_256_bits_for_hmac_sha256_algorithm");
        shortProps.setAccessTokenExpiration(-1000L); // already expired
        shortProps.setRefreshTokenExpiration(0L);
        JwtTokenProvider shortProvider = new JwtTokenProvider(shortProps);

        String token = shortProvider.generateAccessToken(1L, "u@v.com", List.of());
        assertThat(shortProvider.isValid(token)).isFalse();
    }

    @Test
    void refreshToken_doesNotContainRoles() {
        String refresh = provider.generateRefreshToken(1L, "u@v.com");
        assertThat(provider.isValid(refresh)).isTrue();
        assertThat(provider.getRoles(refresh)).isEmpty();
    }
}
