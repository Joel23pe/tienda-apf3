package com.apf2.tienda.service;

import com.apf2.tienda.dto.ItemVentaRequest;
import com.apf2.tienda.exception.RecursoNoEncontradoException;
import com.apf2.tienda.model.Producto;
import com.apf2.tienda.model.Venta;
import com.apf2.tienda.repository.ProductoRepository;
import com.apf2.tienda.repository.VentaRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class VentaServiceTest {

    @Mock
    private VentaRepository ventaRepo;
    @Mock
    private ProductoRepository productoRepo;

    private VentaService service;
    private Producto laptop;

    @BeforeEach
    void preparar() {
        service = new VentaService(ventaRepo, productoRepo);
        laptop = new Producto();
        laptop.setId(1L);
        laptop.setNombre("Laptop");
        laptop.setPrecio(new BigDecimal("2500.00"));
        laptop.setStock(13);
    }

    @Test
    void registraVentaDescuentaStockYCalculaTotal() {
        when(productoRepo.findByIdForUpdate(1L)).thenReturn(Optional.of(laptop));
        when(ventaRepo.save(any(Venta.class))).thenAnswer(i -> i.getArgument(0));

        Venta venta = service.registrarVenta(List.of(new ItemVentaRequest(1L, 2)), "admin");

        assertThat(laptop.getStock()).isEqualTo(11);
        assertThat(venta.getTotal()).isEqualByComparingTo("5000.00");
        assertThat(venta.getUsuario()).isEqualTo("admin");
        verify(ventaRepo).save(any(Venta.class));
    }

    @Test
    void unaLineasRepetidasDelMismoProducto() {
        when(productoRepo.findByIdForUpdate(1L)).thenReturn(Optional.of(laptop));
        when(ventaRepo.save(any(Venta.class))).thenAnswer(i -> i.getArgument(0));

        Venta venta = service.registrarVenta(
                List.of(new ItemVentaRequest(1L, 2), new ItemVentaRequest(1L, 3)), "admin");

        assertThat(laptop.getStock()).isEqualTo(8);
        assertThat(venta.getTotal()).isEqualByComparingTo("12500.00");
    }

    @Test
    void rechazaVentaConStockInsuficienteYNoGuarda() {
        when(productoRepo.findByIdForUpdate(1L)).thenReturn(Optional.of(laptop));

        assertThatThrownBy(() -> service.registrarVenta(List.of(new ItemVentaRequest(1L, 999)), "admin"))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("Stock insuficiente");

        assertThat(laptop.getStock()).isEqualTo(13);
        verify(ventaRepo, never()).save(any(Venta.class));
    }

    @Test
    void rechazaProductoInexistente() {
        when(productoRepo.findByIdForUpdate(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.registrarVenta(List.of(new ItemVentaRequest(99L, 1)), "admin"))
                .isInstanceOf(RecursoNoEncontradoException.class);
    }

    @Test
    void rechazaListaVacia() {
        assertThatThrownBy(() -> service.registrarVenta(List.of(), "admin"))
                .isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void rechazaCantidadCeroONegativa() {
        assertThatThrownBy(() -> service.registrarVenta(List.of(new ItemVentaRequest(1L, 0)), "admin"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("mayor a 0");
    }
}