package com.example.productmanagement.product;

import com.example.productmanagement.product.dto.ProductRequest;
import com.example.productmanagement.product.dto.ProductResponse;
import org.springframework.stereotype.Component;

import java.util.Locale;

@Component
public class ProductMapper {

    public Product toEntity(ProductRequest request) {
        return new Product(
                normalizeSku(request.sku()),
                request.name().trim(),
                normalizeDescription(request.description()),
                request.price(),
                request.stockQuantity(),
                request.category(),
                request.isActiveOrDefault()
        );
    }

    public void updateEntity(Product product, ProductRequest request) {
        product.setSku(normalizeSku(request.sku()));
        product.setName(request.name().trim());
        product.setDescription(normalizeDescription(request.description()));
        product.setPrice(request.price());
        product.setStockQuantity(request.stockQuantity());
        product.setCategory(request.category());
        product.setActive(request.isActiveOrDefault());
    }

    public ProductResponse toResponse(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getSku(),
                product.getName(),
                product.getDescription(),
                product.getPrice(),
                product.getStockQuantity(),
                product.getCategory(),
                product.isActive(),
                product.getCreatedAt(),
                product.getUpdatedAt(),
                product.getVersion()
        );
    }

    public static String normalizeSku(String sku) {
        return sku.trim().toUpperCase(Locale.ROOT);
    }

    private static String normalizeDescription(String description) {
        if (description == null) {
            return null;
        }
        String trimmed = description.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
