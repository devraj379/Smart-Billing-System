package com.devraj.smartbilling.controller;

import com.devraj.smartbilling.dto.AuthRequest;
import com.devraj.smartbilling.dto.AuthResponse;
import com.devraj.smartbilling.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:3000")
public class AuthController {

    private final UserService userService;

    public AuthController(UserService userService) {
        this.userService = userService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody AuthRequest request) {

        return ResponseEntity.ok(
                userService.login(
                        request.getEmail(),
                        request.getPassword()
                )
        );
    }
}