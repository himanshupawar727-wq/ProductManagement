package com.example.productmanagement.product;

import com.example.productmanagement.product.dto.ProductRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ProductApiIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ProductRepository productRepository;

    @BeforeEach
    void cleanDatabase() {
        productRepository.deleteAll();
    }

    @Test
    void fullProductCrudLifecycleWorksAgainstH2() throws Exception {
        var createReq = new ProductRequest(
                "int-100",
                "Integration Keyboard",
                "Mechanical keyboard",
                new BigDecimal("119.99"),
                15,
                ProductCategory.ELECTRONICS,
                true,
                null
        );

        String createdJson = mockMvc.perform(post("/api/v1/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(createReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.sku").value("INT-100"))
                .andReturn()
                .getResponse()
                .getContentAsString();

        Long id = objectMapper.readTree(createdJson).get("id").asLong();
        Long version = objectMapper.readTree(createdJson).get("version").asLong();

        mockMvc.perform(get("/api/v1/products/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalProducts").value(1))
                .andExpect(jsonPath("$.activeProducts").value(1));

        mockMvc.perform(patch("/api/v1/products/{id}/stock", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"stockQuantity\": 5}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.stockQuantity").value(5));

        var updatedRead = mockMvc.perform(get("/api/v1/products/{id}", id))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();
        Long updatedVersion = objectMapper.readTree(updatedRead).get("version").asLong();

        var updateReq = new ProductRequest(
                "INT-100",
                "Integration Keyboard Pro",
                "Updated description",
                new BigDecimal("139.99"),
                5,
                ProductCategory.ELECTRONICS,
                true,
                updatedVersion
        );

        mockMvc.perform(put("/api/v1/products/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateReq)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Integration Keyboard Pro"))
                .andExpect(jsonPath("$.price").value(139.99));

        // Stale version fails with 409 Conflict
        var staleUpdateReq = new ProductRequest(
                "INT-100",
                "Stale Update",
                "Should fail",
                new BigDecimal("99.99"),
                5,
                ProductCategory.ELECTRONICS,
                true,
                version
        );

        mockMvc.perform(put("/api/v1/products/{id}", id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(staleUpdateReq)))
                .andExpect(status().isConflict());

        mockMvc.perform(delete("/api/v1/products/{id}", id))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/v1/products/{id}", id))
                .andExpect(status().isNotFound());
    }
}
