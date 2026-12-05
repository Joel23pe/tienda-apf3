package com.apf2.tienda.controller;

import com.apf2.tienda.security.JwtUtil;
import com.apf2.tienda.service.RefreshTokenService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Sesión segura: access JWT corto (en memoria del navegador) + refresh token
 * en cookie HttpOnly. No modifica /api/auth/login ni /api/auth/register.
 */
@RestController
@RequestMapping("/api/auth")
public class SesionController {

    private static final String COOKIE = "refresh_token";

    public record Credenciales(String username, String password) {}
    public record SesionDto(String token, String username, List<String> roles) {}

    private final AuthenticationManager authManager;
    private final UserDetailsService userDetailsService;
    private final JwtUtil jwtUtil;
    private final RefreshTokenService refreshService;
    private final boolean cookieSegura;
    private final long dias;

    public SesionController(AuthenticationManager authManager,
                            UserDetailsService userDetailsService,
                            JwtUtil jwtUtil,
                            RefreshTokenService refreshService,
                            @Value("${app.cookie.secure:false}") boolean cookieSegura,
                            @Value("${app.jwt.refresh-days:7}") long dias) {
        this.authManager = authManager;
        this.userDetailsService = userDetailsService;
        this.jwtUtil = jwtUtil;
        this.refreshService = refreshService;
        this.cookieSegura = cookieSegura;
        this.dias = dias;
    }

    @PostMapping("/signin")
    public ResponseEntity<Object> signin(@RequestBody Credenciales c) {
        if (c == null || c.username() == null || c.password() == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Credenciales inválidas"));
        }
        try {
            Authentication auth = authManager.authenticate(
                    new UsernamePasswordAuthenticationToken(c.username(), c.password()));
            List<String> roles = auth.getAuthorities().stream().map(GrantedAuthority::getAuthority).toList();
            return respuesta(auth.getName(), roles);
        } catch (AuthenticationException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Credenciales inválidas"));
        }
    }

    @PostMapping("/refresh")
    public ResponseEntity<Object> refresh(@CookieValue(name = COOKIE, required = false) String token) {
        Optional<String> usuario = token == null ? Optional.empty() : refreshService.consumir(token);
        if (usuario.isEmpty()) {
            return sinSesion();
        }
        try {
            UserDetails ud = userDetailsService.loadUserByUsername(usuario.get());
            List<String> roles = ud.getAuthorities().stream().map(GrantedAuthority::getAuthority).toList();
            return respuesta(ud.getUsername(), roles);
        } catch (UsernameNotFoundException e) {
            return sinSesion();
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(@CookieValue(name = COOKIE, required = false) String token) {
        if (token != null) refreshService.revocar(token);
        return ResponseEntity.noContent()
                .header(HttpHeaders.SET_COOKIE, cookie("", Duration.ZERO).toString())
                .build();
    }

    private ResponseEntity<Object> respuesta(String username, List<String> roles) {
        String jwt = jwtUtil.generarToken(username, roles);
        String refresh = refreshService.crear(username);
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie(refresh, Duration.ofDays(dias)).toString())
                .body(new SesionDto(jwt, username, roles));
    }

    private ResponseEntity<Object> sinSesion() {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .header(HttpHeaders.SET_COOKIE, cookie("", Duration.ZERO).toString())
                .body(Map.of("error", "Sesión no válida o vencida"));
    }

    private ResponseCookie cookie(String valor, Duration duracion) {
        return ResponseCookie.from(COOKIE, valor)
                .httpOnly(true)
                .secure(cookieSegura)
                .sameSite("Lax")
                .path("/api/auth")
                .maxAge(duracion)
                .build();
    }
}