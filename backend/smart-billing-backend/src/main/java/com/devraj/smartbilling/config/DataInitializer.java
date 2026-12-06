package com.devraj.smartbilling.config;

import com.devraj.smartbilling.entity.Category;
import com.devraj.smartbilling.entity.Customer;
import com.devraj.smartbilling.entity.DiscountType;
import com.devraj.smartbilling.entity.Product;
import com.devraj.smartbilling.entity.User;
import com.devraj.smartbilling.repository.CategoryRepository;
import com.devraj.smartbilling.repository.CustomerRepository;
import com.devraj.smartbilling.repository.ProductRepository;
import com.devraj.smartbilling.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(
            UserRepository userRepository,
            CategoryRepository categoryRepository,
            ProductRepository productRepository,
            CustomerRepository customerRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.categoryRepository = categoryRepository;
        this.productRepository = productRepository;
        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedUsers();
        seedCategoriesAndProducts();
        seedCustomers();
    }

    private void seedUsers() {
        if (!userRepository.existsByEmail("admin@smartbilling.com")) {
            User admin = User.builder()
                    .name("System Administrator")
                    .email("admin@smartbilling.com")
                    .password(passwordEncoder.encode("Admin@123"))
                    .role("ADMIN")
                    .phone("9876543210")
                    .build();
            userRepository.save(admin);
        }

        if (!userRepository.existsByEmail("cashier@smartbilling.com")) {
            User cashier = User.builder()
                    .name("Cashier Desk 1")
                    .email("cashier@smartbilling.com")
                    .password(passwordEncoder.encode("Cashier@123"))
                    .role("CASHIER")
                    .phone("9876543211")
                    .build();
            userRepository.save(cashier);
        }
    }

    private void seedCategoriesAndProducts() {
        if (categoryRepository.count() == 0) {
            Category grocery = categoryRepository.save(Category.builder()
                    .name("Groceries & Staples")
                    .description("Daily grocery essentials and food grains")
                    .build());

            Category dairy = categoryRepository.save(Category.builder()
                    .name("Dairy & Bakery")
                    .description("Milk, cheese, butter, bread, and pastries")
                    .build());

            Category beverages = categoryRepository.save(Category.builder()
                    .name("Beverages")
                    .description("Soft drinks, juices, tea, coffee, and energy drinks")
                    .build());

            Category snacks = categoryRepository.save(Category.builder()
                    .name("Snacks & Munchies")
                    .description("Chips, biscuits, cookies, and chocolates")
                    .build());

            Category personalCare = categoryRepository.save(Category.builder()
                    .name("Personal Care")
                    .description("Soap, shampoo, skincare, and oral care")
                    .build());

            if (productRepository.count() == 0) {
                List<Product> products = List.of(
                        Product.builder()
                                .name("Basmati Rice 5kg")
                                .sku("GROC-RIC-001")
                                .barcode("890103000001")
                                .category(grocery)
                                .price(new BigDecimal("450.00"))
                                .gst(new BigDecimal("5.00"))
                                .discount(new BigDecimal("20.00"))
                                .discountType(DiscountType.FIXED)
                                .quantity(40)
                                .reorderLevel(10)
                                .description("Premium aged royal basmati rice")
                                .build(),
                        Product.builder()
                                .name("Sunflower Oil 1L")
                                .sku("GROC-OIL-002")
                                .barcode("890103000002")
                                .category(grocery)
                                .price(new BigDecimal("160.00"))
                                .gst(new BigDecimal("5.00"))
                                .discount(BigDecimal.ZERO)
                                .discountType(DiscountType.NONE)
                                .quantity(25)
                                .reorderLevel(8)
                                .description("Refined healthy cooking sunflower oil")
                                .build(),
                        Product.builder()
                                .name("Amul Gold Milk 500ml")
                                .sku("DAIR-MLK-001")
                                .barcode("890103000003")
                                .category(dairy)
                                .price(new BigDecimal("33.00"))
                                .gst(BigDecimal.ZERO)
                                .discount(BigDecimal.ZERO)
                                .discountType(DiscountType.NONE)
                                .quantity(50)
                                .reorderLevel(15)
                                .description("Pasteurized full cream fresh milk")
                                .build(),
                        Product.builder()
                                .name("Amul Butter 100g")
                                .sku("DAIR-BUT-002")
                                .barcode("890103000004")
                                .category(dairy)
                                .price(new BigDecimal("58.00"))
                                .gst(new BigDecimal("12.00"))
                                .discount(new BigDecimal("5.00"))
                                .discountType(DiscountType.PERCENTAGE)
                                .quantity(30)
                                .reorderLevel(10)
                                .description("Delicious salted dairy butter")
                                .build(),
                        Product.builder()
                                .name("Coca Cola 750ml")
                                .sku("BEV-COK-001")
                                .barcode("890103000005")
                                .category(beverages)
                                .price(new BigDecimal("45.00"))
                                .gst(new BigDecimal("18.00"))
                                .discount(BigDecimal.ZERO)
                                .discountType(DiscountType.NONE)
                                .quantity(60)
                                .reorderLevel(15)
                                .description("Chilled carbonated soft drink")
                                .build(),
                        Product.builder()
                                .name("Nescafe Classic Coffee 50g")
                                .sku("BEV-NES-002")
                                .barcode("890103000006")
                                .category(beverages)
                                .price(new BigDecimal("185.00"))
                                .gst(new BigDecimal("18.00"))
                                .discount(new BigDecimal("10.00"))
                                .discountType(DiscountType.PERCENTAGE)
                                .quantity(20)
                                .reorderLevel(5)
                                .description("100% pure instant coffee powder")
                                .build(),
                        Product.builder()
                                .name("Lay's India's Magic Masala 50g")
                                .sku("SNAK-LAY-001")
                                .barcode("890103000007")
                                .category(snacks)
                                .price(new BigDecimal("20.00"))
                                .gst(new BigDecimal("12.00"))
                                .discount(BigDecimal.ZERO)
                                .discountType(DiscountType.NONE)
                                .quantity(80)
                                .reorderLevel(20)
                                .description("Crunchy spicy potato chips")
                                .build(),
                        Product.builder()
                                .name("Dove Cream Beauty Bar 100g")
                                .sku("PCAR-DOV-001")
                                .barcode("890103000008")
                                .category(personalCare)
                                .price(new BigDecimal("65.00"))
                                .gst(new BigDecimal("18.00"))
                                .discount(new BigDecimal("5.00"))
                                .discountType(DiscountType.FIXED)
                                .quantity(35)
                                .reorderLevel(10)
                                .description("Gentle moisturizing bathing soap")
                                .build()
                );
                productRepository.saveAll(products);
            }
        }
    }

    private void seedCustomers() {
        if (customerRepository.count() == 0) {
            List<Customer> customers = List.of(
                    Customer.builder()
                            .name("Walk-in Customer")
                            .phone("0000000000")
                            .email("walkin@smartbilling.local")
                            .address("Store Counter")
                            .build(),
                    Customer.builder()
                            .name("Rahul Sharma")
                            .phone("9811122334")
                            .email("rahul.sharma@example.com")
                            .address("A-12, Green Park, New Delhi")
                            .build(),
                    Customer.builder()
                            .name("Priya Patel")
                            .phone("9822233445")
                            .email("priya.patel@example.com")
                            .address("B-404, Sunrise Heights, Mumbai")
                            .build(),
                    Customer.builder()
                            .name("Amit Kumar")
                            .phone("9833344556")
                            .email("amit.kumar@example.com")
                            .address("C-21, Sector 15, Noida")
                            .build()
            );
            customerRepository.saveAll(customers);
        }
    }
}
