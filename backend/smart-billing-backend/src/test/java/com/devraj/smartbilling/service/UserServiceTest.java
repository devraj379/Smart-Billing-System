package com.devraj.smartbilling.service;

import com.devraj.smartbilling.dto.AuthResponse;
import com.devraj.smartbilling.entity.User;
import com.devraj.smartbilling.repository.UserRepository;
import com.devraj.smartbilling.security.JwtService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private UserService userService;

    private User sampleUser;

    @BeforeEach
    void setUp() {
        sampleUser = User.builder()
                .id(1L)
                .name("Admin User")
                .email("admin@smartbilling.com")
                .password("encoded_pass")
                .role("ADMIN")
                .phone("9876543210")
                .build();
    }

    @Test
    @DisplayName("Should create user with BCrypt encoded password")
    void shouldCreateUserWithEncodedPassword() {
        User rawUser = User.builder()
                .name("New Cashier")
                .email("cashier2@smartbilling.com")
                .password("RawPass123")
                .role("CASHIER")
                .build();

        when(userRepository.existsByEmail("cashier2@smartbilling.com")).thenReturn(false);
        when(passwordEncoder.encode("RawPass123")).thenReturn("encoded_pass");
        when(userRepository.save(any(User.class))).thenReturn(rawUser);

        User created = userService.createUser(rawUser);

        assertNotNull(created);
        verify(passwordEncoder, times(1)).encode("RawPass123");
        verify(userRepository, times(1)).save(rawUser);
    }

    @Test
    @DisplayName("Should reject duplicate email registration")
    void shouldRejectDuplicateEmail() {
        when(userRepository.existsByEmail("admin@smartbilling.com")).thenReturn(true);

        assertThrows(RuntimeException.class, () -> userService.createUser(sampleUser));
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("Should authenticate and generate JWT on valid credentials")
    void shouldLoginSuccessfully() {
        when(userRepository.findByEmail("admin@smartbilling.com")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("Admin@123", "encoded_pass")).thenReturn(true);
        when(jwtService.generateToken(eq(1L), eq("admin@smartbilling.com"), eq("ADMIN")))
                .thenReturn("mock_jwt_token_xyz");

        AuthResponse authResponse = userService.login("admin@smartbilling.com", "Admin@123");

        assertNotNull(authResponse);
        assertEquals("mock_jwt_token_xyz", authResponse.getToken());
        assertEquals("Admin User", authResponse.getName());
        assertEquals("ADMIN", authResponse.getRole());
    }

    @Test
    @DisplayName("Should throw exception on invalid password")
    void shouldFailLoginOnWrongPassword() {
        when(userRepository.findByEmail("admin@smartbilling.com")).thenReturn(Optional.of(sampleUser));
        when(passwordEncoder.matches("WrongPass", "encoded_pass")).thenReturn(false);

        assertThrows(RuntimeException.class, () -> userService.login("admin@smartbilling.com", "WrongPass"));
    }
}
