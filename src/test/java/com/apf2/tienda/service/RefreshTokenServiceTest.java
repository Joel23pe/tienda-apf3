package com.apf2.tienda.service;

import com.apf2.tienda.model.RefreshToken;
import com.apf2.tienda.repository.RefreshTokenRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class RefreshTokenServiceTest {

    @Mock
    RefreshTokenRepository repo;

    RefreshTokenService service;

    @BeforeEach
    void init() {
        service = new RefreshTokenService(repo, 7);
    }

    @Test
    void crearGuardaSoloElHashNuncaElTokenEnClaro() {
        String token = service.crear("admin");

        ArgumentCaptor<RefreshToken> captor = ArgumentCaptor.forClass(RefreshToken.class);
        verify(repo).save(captor.capture());
        RefreshToken guardado = captor.getValue();

        assertEquals("admin", guardado.getUsername());
        assertNotEquals(token, guardado.getTokenHash());
        assertEquals(64, guardado.getTokenHash().length());
        assertTrue(guardado.getExpiraEn().isAfter(Instant.now()));
    }

    @Test
    void consumirDevuelveElUsuarioYBorraElToken() {
        RefreshToken rt = new RefreshToken();
        rt.setUsername("admin");
        rt.setExpiraEn(Instant.now().plusSeconds(60));
        when(repo.findByTokenHash(anyString())).thenReturn(Optional.of(rt));

        assertEquals("admin", service.consumir("token").orElseThrow());
        verify(repo).delete(rt);
    }

    @Test
    void unTokenVencidoNoSirveYSeBorra() {
        RefreshToken rt = new RefreshToken();
        rt.setUsername("admin");
        rt.setExpiraEn(Instant.now().minusSeconds(60));
        when(repo.findByTokenHash(anyString())).thenReturn(Optional.of(rt));

        assertTrue(service.consumir("token").isEmpty());
        verify(repo).delete(rt);
    }

    @Test
    void unTokenInexistenteNoSirve() {
        when(repo.findByTokenHash(anyString())).thenReturn(Optional.empty());

        assertTrue(service.consumir("token-falso").isEmpty());
        verify(repo, never()).delete(any(RefreshToken.class));
    }

    @Test
    void revocarBorraElToken() {
        service.revocar("token");
        verify(repo).deleteByTokenHash(anyString());
    }
}
