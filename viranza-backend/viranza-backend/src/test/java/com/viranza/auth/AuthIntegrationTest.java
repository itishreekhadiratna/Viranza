package com.viranza.auth;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.viranza.user.UserRepository;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthIntegrationTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @Autowired UserRepository userRepository;

    @AfterEach
    void cleanup() {
        userRepository.findByEmail("integration@viranza.com").ifPresent(userRepository::delete);
    }

    @Test
    void register_validRequest_returns201WithTokens() throws Exception {
        var body = """
                {
                  "fullName": "Integration User",
                  "email": "integration@viranza.com",
                  "password": "Test@1234",
                  "phone": "9876543210"
                }""";

        mockMvc.perform(post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.accessToken", not(emptyString())))
                .andExpect(jsonPath("$.data.refreshToken", not(emptyString())))
                .andExpect(jsonPath("$.data.user.email", is("integration@viranza.com")));
    }

    @Test
    void register_duplicateEmail_returns409() throws Exception {
        var body = """
                {
                  "fullName": "User One",
                  "email": "integration@viranza.com",
                  "password": "Test@1234",
                  "phone": "9876543211"
                }""";

        // First registration
        mockMvc.perform(post("/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body)).andExpect(status().isCreated());

        // Duplicate
        mockMvc.perform(post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.success", is(false)));
    }

    @Test
    void register_invalidEmail_returns400() throws Exception {
        var body = """
                {
                  "fullName": "Bad User",
                  "email": "not-an-email",
                  "password": "Test@1234",
                  "phone": "9876543210"
                }""";

        mockMvc.perform(post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success", is(false)));
    }

    @Test
    void login_correctCredentials_returns200WithTokens() throws Exception {
        // Register first
        var reg = """
                {
                  "fullName": "Login Test",
                  "email": "integration@viranza.com",
                  "password": "Test@1234",
                  "phone": "9876543210"
                }""";
        mockMvc.perform(post("/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(reg));

        var login = """
                {
                  "email": "integration@viranza.com",
                  "password": "Test@1234"
                }""";

        mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(login))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken", not(emptyString())));
    }

    @Test
    void login_wrongPassword_returns401() throws Exception {
        var body = """
                {
                  "email": "integration@viranza.com",
                  "password": "WrongPass@99"
                }""";

        mockMvc.perform(post("/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void me_withoutToken_returns403() throws Exception {
        mockMvc.perform(get("/auth/me"))
                .andExpect(status().isForbidden());
    }

    @Test
    void forgotPassword_unknownEmail_stillReturns200() throws Exception {
        // Security: must not reveal whether email exists
        var body = """
                { "email": "nobody@viranza.com" }""";

        mockMvc.perform(post("/auth/forgot-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)));
    }
}
