package com.weighbarcode.auth;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import java.util.Optional;
import static org.assertj.core.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock UserRepository userRepository;
    @Mock JwtUtil jwtUtil;
    @Mock org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;
    @InjectMocks AuthService authService;

    @Test
    void login_withValidCredentials_returnsToken() {
        User user = new User();
        user.setUsername("admin");
        user.setPassword("encoded-password");
        user.setRole("ADMIN");
        when(userRepository.findByUsername("admin")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("password", "encoded-password")).thenReturn(true);
        when(jwtUtil.generateToken("admin", "ADMIN")).thenReturn("mock-token");

        String token = authService.login("admin", "password");

        assertThat(token).isEqualTo("mock-token");
    }

    @Test
    void login_withInvalidPassword_throwsException() {
        User user = new User();
        user.setUsername("admin");
        user.setPassword("encoded-password");
        user.setRole("ADMIN");
        when(userRepository.findByUsername("admin")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("wrong", "encoded-password")).thenReturn(false);

        assertThatThrownBy(() -> authService.login("admin", "wrong"))
            .isInstanceOf(RuntimeException.class)
            .hasMessageContaining("Invalid credentials");
    }

    @Test
    void login_withUnknownUser_throwsException() {
        when(userRepository.findByUsername("ghost")).thenReturn(Optional.empty());
        assertThatThrownBy(() -> authService.login("ghost", "any"))
            .isInstanceOf(RuntimeException.class);
    }
}
