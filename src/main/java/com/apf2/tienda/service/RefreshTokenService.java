package com.apf2.tienda.service;

import com.apf2.tienda.model.RefreshToken;
import com.apf2.tienda.repository.RefreshTokenRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;

@Service
public class RefreshTokenService {

    private final RefreshTokenRepository repo;
    private final long dias;
    private final SecureRandom random = new SecureRandom();

    public RefreshTokenService(RefreshTokenRepository repo,
                               @Value("${app.jwt.refresh-days:7}") long dias) {
        this.repo = repo;
        this.dias = dias;
    }

    @Transactional
    public String crear(String username) {
        byte[] bytes = new byte[48];
        random.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        RefreshToken rt = new RefreshToken();
        rt.setTokenHash(hash(token));
        rt.setUsername(username);
        rt.setExpiraEn(Instant.now().plus(dias, ChronoUnit.DAYS));
        repo.save(rt);
        return token;
    }

    @Transactional
    public Optional<String> consumir(String token) {
        Optional<RefreshToken> encontrado = repo.findByTokenHash(hash(token));
        if (encontrado.isEmpty()) return Optional.empty();
        RefreshToken rt = encontrado.get();
        repo.delete(rt);
        if (rt.getExpiraEn().isBefore(Instant.now())) return Optional.empty();
        return Optional.of(rt.getUsername());
    }

    @Transactional
    public void revocar(String token) {
        repo.deleteByTokenHash(hash(token));
    }

    private static String hash(String token) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}