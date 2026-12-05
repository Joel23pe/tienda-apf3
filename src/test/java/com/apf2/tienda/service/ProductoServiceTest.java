package com.apf2.tienda.service;

import com.apf2.tienda.exception.RecursoNoEncontradoException;
import com.apf2.tienda.model.Categoria;
import com.apf2.tienda.model.Producto;
import com.apf2.tienda.repository.ProductoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductoServiceTest {

    @Mock
    private ProductoRepository repo;
    @Mock
    private CategoriaService categoriaService;

    private ProductoService service;

    @BeforeEach
    void preparar() {
        service = new ProductoService(repo, categoriaService);
    }

    private Producto producto(Long id, String nombre, String precio, int stock) {
        Producto p = new Producto();
        p.setId(id);
        p.setNombre(nombre);
        p.setPrecio(new BigDecimal(precio));
        p.setStock(stock);
        return p;
    }

    @Test
    void obtenerLanzaExcepcionSiNoExiste() {
        when(repo.findById(5L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.obtener(5L))
                .isInstanceOf(RecursoNoEncontradoException.class)
                .hasMessageContaining("5");
    }

    @Test
    void crearIgnoraElIdEnviadoYGuarda() {
        Producto nuevo = producto(77L, "Mouse", "45.90", 10);
        when(repo.save(any(Producto.class))).thenAnswer(i -> i.getArgument(0));

        Producto guardado = service.crear(nuevo);

        assertThat(guardado.getId()).isNull();
        assertThat(guardado.getNombre()).isEqualTo("Mouse");
        verify(repo).save(nuevo);
    }

    @Test
    void actualizarCambiaDatosYConservaLaCategoriaSiNoSeEnvia() {
        Producto existente = producto(1L, "Laptop", "2500.00", 13);
        Categoria categoria = new Categoria();
        existente.setCategoria(categoria);
        when(repo.findById(1L)).thenReturn(Optional.of(existente));
        when(repo.save(any(Producto.class))).thenAnswer(i -> i.getArgument(0));

        Producto datos = producto(null, "Laptop Gamer", "3000.00", 8);
        Producto resultado = service.actualizar(1L, datos);

        assertThat(resultado.getNombre()).isEqualTo("Laptop Gamer");
        assertThat(resultado.getPrecio()).isEqualByComparingTo("3000.00");
        assertThat(resultado.getStock()).isEqualTo(8);
        assertThat(resultado.getCategoria()).isSameAs(categoria);
    }

    @Test
    void eliminarBorraElProductoExistente() {
        Producto existente = producto(2L, "Disco", "599.00", 8);
        when(repo.findById(2L)).thenReturn(Optional.of(existente));

        service.eliminar(2L);

        verify(repo).delete(existente);
    }
}