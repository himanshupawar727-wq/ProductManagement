package com.example.productmanagement.config;

import com.example.productmanagement.product.Product;
import com.example.productmanagement.product.ProductCategory;
import com.example.productmanagement.product.ProductRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@Profile("!test")
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final ProductRepository productRepository;

    public DataSeeder(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    public void run(String... args) {
        if (productRepository.count() > 0) {
            return;
        }

        List<Product> seedProducts = List.of(
                new Product(
                        "ELEC-1001",
                        "Wireless Noise-Canceling Headphones",
                        "Over-ear Bluetooth 5.3 headphones with 35-hour battery life and USB-C fast charging.",
                        new BigDecimal("199.99"),
                        24,
                        ProductCategory.ELECTRONICS,
                        true
                ),
                new Product(
                        "ELEC-1002",
                        "Mechanical Keyboard 75%",
                        "Hot-swappable aluminum mechanical keyboard with tactile switches and RGB backlight.",
                        new BigDecimal("129.50"),
                        8,
                        ProductCategory.ELECTRONICS,
                        true
                ),
                new Product(
                        "ELEC-1003",
                        "4K USB-C Monitor 27-inch",
                        "IPS UHD display with 99% sRGB color accuracy and 65W USB-C power delivery.",
                        new BigDecimal("379.00"),
                        0,
                        ProductCategory.ELECTRONICS,
                        true
                ),
                new Product(
                        "HOME-2001",
                        "Stainless Steel Pour-Over Kettle",
                        "1.0L precision gooseneck electric kettle with variable temperature control.",
                        new BigDecimal("64.95"),
                        19,
                        ProductCategory.HOME_KITCHEN,
                        true
                ),
                new Product(
                        "HOME-2002",
                        "Cast Iron Dutch Oven 5.5 Qt",
                        "Enameled cast iron pot suited for slow cooking, braising, and sourdough baking.",
                        new BigDecimal("89.99"),
                        6,
                        ProductCategory.HOME_KITCHEN,
                        true
                ),
                new Product(
                        "CLTH-3001",
                        "Merino Wool Crewneck Sweater",
                        "Lightweight breathable 100% merino wool knit in charcoal heather.",
                        new BigDecimal("78.00"),
                        35,
                        ProductCategory.CLOTHING,
                        true
                ),
                new Product(
                        "BOOK-4001",
                        "Designing Data-Intensive Applications",
                        "Comprehensive guide to reliable, scalable, and maintainable distributed systems.",
                        new BigDecimal("44.99"),
                        42,
                        ProductCategory.BOOKS,
                        true
                ),
                new Product(
                        "SPRT-5001",
                        "Carbon Fiber Trekking Poles",
                        "Adjustable lightweight folding poles with cork grips for trail hiking.",
                        new BigDecimal("54.50"),
                        14,
                        ProductCategory.SPORTS,
                        true
                ),
                new Product(
                        "OTHR-6001",
                        "Minimalist Desk Organizer Set",
                        "Modular bamboo and matte steel tray system for stationery and cables.",
                        new BigDecimal("34.00"),
                        0,
                        ProductCategory.OTHER,
                        false
                )
        );

        productRepository.saveAll(seedProducts);
        log.info("Seeded {} sample products into H2 database.", seedProducts.size());
    }
}
