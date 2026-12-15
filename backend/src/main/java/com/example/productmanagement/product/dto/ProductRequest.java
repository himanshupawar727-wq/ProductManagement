package com.example.productmanagement.product.dto;

import com.example.productmanagement.product.ProductCategory;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record ProductRequest(
        @NotBlank(message = "SKU is required.")
        @Size(min = 2, max = 32, message = "SKU must be between 2 and 32 characters.")
        @Pattern(
                regexp = "^[A-Za-z0-9_-]+$",
                message = "SKU may contain only letters, numbers, hyphens, and underscores."
        )
        String sku,

        @NotBlank(message = "Product name is required.")
        @Size(min = 2, max = 120, message = "Product name must be between 2 and 120 characters.")
        String name,

        @Size(max = 1000, message = "Description cannot exceed 1000 characters.")
        String description,

        @NotNull(message = "Price is required.")
        @DecimalMin(value = "0.01", message = "Price must be at least 0.01.")
        @Digits(integer = 10, fraction = 2, message = "Price must have up to 10 integer digits and 2 decimal places.")
        BigDecimal price,

        @NotNull(message = "Stock quantity is required.")
        @Min(value = 0, message = "Stock quantity cannot be negative.")
        Integer stockQuantity,

        @NotNull(message = "Category is required.")
        ProductCategory category,

        Boolean active,

        Long version
) {
    public boolean isActiveOrDefault() {
        return active == null || active;
    }
}
