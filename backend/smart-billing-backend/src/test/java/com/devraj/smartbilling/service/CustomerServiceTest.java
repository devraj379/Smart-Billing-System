package com.devraj.smartbilling.service;

import com.devraj.smartbilling.dto.CustomerResponse;
import com.devraj.smartbilling.entity.Customer;
import com.devraj.smartbilling.repository.CustomerRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CustomerServiceTest {

    @Mock
    private CustomerRepository customerRepository;

    @InjectMocks
    private CustomerService customerService;

    private Customer sampleCustomer;

    @BeforeEach
    void setUp() {
        sampleCustomer = Customer.builder()
                .id(1L)
                .name("John Doe")
                .phone("9876543210")
                .email("john@example.com")
                .address("123 Market Street")
                .build();
    }

    @Test
    @DisplayName("Should return all customer responses")
    void shouldReturnAllCustomerResponses() {
        when(customerRepository.findAll()).thenReturn(List.of(sampleCustomer));

        List<CustomerResponse> result = customerService.getAllCustomerResponses();

        assertNotNull(result);
        assertEquals(1, result.size());
        assertEquals("John Doe", result.get(0).getName());
        verify(customerRepository, times(1)).findAll();
    }

    @Test
    @DisplayName("Should create customer successfully")
    void shouldCreateCustomerSuccessfully() {
        when(customerRepository.save(any(Customer.class))).thenReturn(sampleCustomer);

        Customer created = customerService.createCustomer(sampleCustomer);

        assertNotNull(created);
        assertEquals("John Doe", created.getName());
        verify(customerRepository, times(1)).save(sampleCustomer);
    }

    @Test
    @DisplayName("Should update existing customer")
    void shouldUpdateExistingCustomer() {
        when(customerRepository.findById(1L)).thenReturn(Optional.of(sampleCustomer));
        when(customerRepository.save(any(Customer.class))).thenReturn(sampleCustomer);

        Customer updateRequest = Customer.builder()
                .name("John Updated")
                .phone("9999999999")
                .email("john.updated@example.com")
                .address("New Address")
                .build();

        Customer updated = customerService.updateCustomer(1L, updateRequest);

        assertNotNull(updated);
        verify(customerRepository, times(1)).findById(1L);
        verify(customerRepository, times(1)).save(sampleCustomer);
    }

    @Test
    @DisplayName("Should throw exception when customer not found")
    void shouldThrowWhenCustomerNotFound() {
        when(customerRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> customerService.getCustomerById(99L));
    }
}
