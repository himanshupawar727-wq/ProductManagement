package com.example.productmanagement.product;

import com.example.productmanagement.common.exception.DuplicateResourceException;
import com.example.productmanagement.common.exception.ResourceNotFoundException;
import com.example.productmanagement.product.dto.PagedResponse;
import com.example.productmanagement.product.dto.ProductRequest;
import com.example.productmanagement.product.dto.ProductResponse;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ProductController.class)
class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockitoBean
    private ProductService productService;

    @Test
    void getProductsReturnsPagedResponse() throws Exception {
        var item = new ProductResponse(
                1L, "ELEC-1001", "Headphones", "Noise canceling",
                new BigDecimal("199.99"), 20, ProductCategory.ELECTRONICS, true,
                Instant.now(), Instant.now(), 0L
        );
        var paged = new PagedResponse<>(List.of(item), 0, 10, 1, 1, true, true);

        when(productService.getProducts(any(), any(), any(), any())).thenReturn(paged);

        mockMvc.perform(get("/api/v1/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].sku").value("ELEC-1001"))
                .andExpect(jsonPath("$.totalElements").value(1));
    }

    @Test
    void createProductReturnsCreatedWithLocationHeader() throws Exception {
        var request = new ProductRequest(
                "ELEC-2001", "Webcam 4K", "HDR webcam",
                new BigDecimal("129.00"), 15, ProductCategory.ELECTRONICS, true, null
        );
        var created = new ProductResponse(
                10L, "ELEC-2001", "Webcam 4K", "HDR webcam",
                new BigDecimal("129.00"), 15, ProductCategory.ELECTRONICS, true,
                Instant.now(), Instant.now(), 0L
        );

        when(productService.createProduct(any())).thenReturn(created);

        mockMvc.perform(post("/api/v1/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(header().string("Location", "http://localhost/api/v1/products/10"))
                .andExpect(jsonPath("$.id").value(10));
    }

    @Test
    void createProductReturnsValidationProblemDetail() throws Exception {
        var invalid = new ProductRequest(
                "!", "", null, new BigDecimal("0.00"), -5, null, true, null
        );

        mockMvc.perform(post("/api/v1/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalid)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.title").value("Validation Error"))
                .andExpect(jsonPath("$.errors.sku").exists())
                .andExpect(jsonPath("$.errors.name").exists())
                .andExpect(jsonPath("$.errors.price").exists())
                .andExpect(jsonPath("$.errors.stockQuantity").exists())
                .andExpect(jsonPath("$.errors.category").exists());
    }

    @Test
    void getMissingProductReturnsNotFoundProblemDetail() throws Exception {
        when(productService.getProductById(999L))
                .thenThrow(new ResourceNotFoundException("Product with id 999 was not found."));

        mockMvc.perform(get("/api/v1/products/999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.title").value("Resource Not Found"));
    }

    @Test
    void duplicateSkuReturnsConflictProblemDetail() throws Exception {
        var request = new ProductRequest(
                "ELEC-1001", "Headphones", null,
                new BigDecimal("99.00"), 10, ProductCategory.ELECTRONICS, true, null
        );
        when(productService.createProduct(any()))
                .thenThrow(new DuplicateResourceException("A product with SKU 'ELEC-1001' already exists."));

        mockMvc.perform(post("/api/v1/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.title").value("Duplicate Resource"));
    }
}
