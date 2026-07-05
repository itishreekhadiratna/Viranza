package com.viranza.product;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ProductIntegrationTest {

    @Autowired MockMvc mockMvc;

    @Test
    void listProducts_noParams_returns200WithPaginatedResult() throws Exception {
        mockMvc.perform(get("/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.data.content", isA(java.util.List.class)))
                .andExpect(jsonPath("$.data.totalElements", isA(Integer.class)));
    }

    @Test
    void listProducts_filterByGender_returnsFilteredList() throws Exception {
        mockMvc.perform(get("/products").param("gender", "MEN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)));
    }

    @Test
    void listProducts_sortByPriceAsc_returns200() throws Exception {
        mockMvc.perform(get("/products").param("sort", "price_asc"))
                .andExpect(status().isOk());
    }

    @Test
    void listProducts_priceRange_returns200() throws Exception {
        mockMvc.perform(get("/products")
                        .param("minPrice", "1000")
                        .param("maxPrice", "5000"))
                .andExpect(status().isOk());
    }

    @Test
    void getProductBySlug_nonExistent_returns404() throws Exception {
        mockMvc.perform(get("/products/this-slug-does-not-exist"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.success", is(false)));
    }

    @Test
    void getTrending_returns200WithList() throws Exception {
        mockMvc.perform(get("/products/trending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", isA(java.util.List.class)));
    }

    @Test
    void getNewArrivals_returns200WithList() throws Exception {
        mockMvc.perform(get("/products/new-arrivals"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", isA(java.util.List.class)));
    }

    @Test
    void listCategories_returns200() throws Exception {
        mockMvc.perform(get("/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data", isA(java.util.List.class)));
    }

    @Test
    void createProduct_withoutAuth_returns403() throws Exception {
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .post("/products")
                        .contentType(org.springframework.http.MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"Test\",\"gender\":\"MEN\",\"basePrice\":999}"))
                .andExpect(status().isForbidden());
    }
}
