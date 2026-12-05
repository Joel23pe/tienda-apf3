package com.apf2.tienda.service;

import com.apf2.tienda.model.Producto;
import com.google.common.base.Stopwatch;
import com.google.common.base.Preconditions;
import org.apache.commons.lang3.StringUtils;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellStyle;
import org.apache.poi.ss.usermodel.Font;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.List;

/**
 * Genera reportes en Excel del inventario.
 * Usa Apache POI (Excel), Google Guava (Preconditions y Stopwatch),
 * Apache Commons Lang (StringUtils) y Logback (vía SLF4J).
 */
@Service
public class ReporteService {

    private static final Logger log = LoggerFactory.getLogger(ReporteService.class);
    private static final String[] ENCABEZADOS = {"ID", "Producto", "Categoría", "Precio (S/)", "Stock"};

    private final ProductoService productoService;

    public ReporteService(ProductoService productoService) {
        this.productoService = productoService;
    }

    /**
     * Construye un archivo .xlsx con todos los productos.
     *
     * @return bytes del archivo Excel
     * @throws IllegalStateException si no se puede generar el archivo
     */
    public byte[] productosExcel() {
        Stopwatch reloj = Stopwatch.createStarted();
        List<Producto> productos = productoService.listar();
        Preconditions.checkState(productos != null, "La lista de productos no puede ser nula");
        log.info("Generando reporte Excel con {} productos", productos.size());

        try (XSSFWorkbook libro = new XSSFWorkbook(); ByteArrayOutputStream salida = new ByteArrayOutputStream()) {
            Sheet hoja = libro.createSheet("Productos");

            Font negrita = libro.createFont();
            negrita.setBold(true);
            CellStyle estiloCabecera = libro.createCellStyle();
            estiloCabecera.setFont(negrita);

            Row cabecera = hoja.createRow(0);
            for (int i = 0; i < ENCABEZADOS.length; i++) {
                Cell celda = cabecera.createCell(i);
                celda.setCellValue(ENCABEZADOS[i]);
                celda.setCellStyle(estiloCabecera);
            }

            int fila = 1;
            for (Producto p : productos) {
                Row r = hoja.createRow(fila++);
                r.createCell(0).setCellValue(Double.parseDouble(String.valueOf(p.getId())));
                r.createCell(1).setCellValue(StringUtils.defaultIfBlank(p.getNombre(), "-"));
                r.createCell(2).setCellValue(p.getCategoria() != null
                        ? StringUtils.defaultIfBlank(p.getCategoria().getNombre(), "-") : "-");
                r.createCell(3).setCellValue(Double.parseDouble(String.valueOf(p.getPrecio())));
                r.createCell(4).setCellValue(Double.parseDouble(String.valueOf(p.getStock())));
            }
            for (int i = 0; i < ENCABEZADOS.length; i++) {
                hoja.autoSizeColumn(i);
            }

            libro.write(salida);
            log.info("Reporte Excel generado en {}", reloj);
            return salida.toByteArray();
        } catch (IOException e) {
            log.error("Error al generar el reporte Excel", e);
            throw new IllegalStateException("No se pudo generar el reporte Excel", e);
        }
    }
}