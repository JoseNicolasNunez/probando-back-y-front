from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, text
from sqlalchemy.exc import SQLAlchemyError

# Importaciones relativas
from ..db import get_session
from .. import models, schemas
from typing import List # Asegúrate de importar List

# Creamos el router para Facturas
router = APIRouter(
    prefix="/facturas",
    tags=["Facturas"]
)

# Endpoint para crear una nueva factura.
@router.post("/", response_model=schemas.FacturaIdOut)
async def crear_factura(
    data: schemas.FacturaCreate, # Requiere el ID del cliente.
    db: AsyncSession = Depends(get_session)
):
    """
    Crea una nueva factura llamando al Stored Procedure 'sp_agregar_factura'.
    """
    try:
        # Tu SP solo necesita el cliente_id, él maneja la fecha internamente.
        sp_query = text("CALL sp_agregar_factura(:cliente_id)")
        
        # Ejecutamos el SP
        result = await db.execute(sp_query, {"cliente_id": data.cliente_id})
        
        # El SP devuelve el ID de la factura, lo leemos
        factura_id_result = result.mappings().first()
        
        await db.commit() # Confirmamos la transacción
        
        if not factura_id_result:
             raise HTTPException(status_code=500, detail="No se pudo crear la factura o obtener el ID.")

        return {"factura_id": factura_id_result['factura_id']}

    except SQLAlchemyError as e:
        await db.rollback()
        raise HTTPException(status_code=500, detail=f"Error de base de datos al crear factura: {str(e)}")


# Endpoint para agregar un ítem a una factura existente.
@router.post("/{factura_id}/items", response_model=List[schemas.DetalleFacturaItemOut])
async def agregar_item_factura(
    factura_id: int,
    item: schemas.DetalleCreate, # Necesita producto_id y cantidad
    db: AsyncSession = Depends(get_session)
):
    """
    Agrega un item a la factura llamando al SP 'sp_agregar_item_detalle'.
    Este SP maneja la transacción, el stock y los errores.
    """
    try:
        sp_query = text(
            "CALL sp_agregar_item_detalle(:facturaID, :productoID, :cantidad_ingresada)"
        )
        
        result = await db.execute(sp_query, {
            "facturaID": factura_id,
            "productoID": item.producto_id,
            "cantidad_ingresada": item.cantidad
        })
        
        # El SP devuelve el detalle actualizado O un mensaje de error
        sp_response = result.mappings().all()
        await db.commit()

        # Si el SP devolvió un error (ej. "Stock insuficiente")
        if sp_response and sp_response[0].get('tipo') == 'ERROR':
            raise HTTPException(status_code=400, detail=sp_response[0].get('mensaje'))
            
        return sp_response # Si tiene éxito, devuelve el detalle actualizado

    except SQLAlchemyError as e:
        await db.rollback()
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {str(e)}")

# --- Endpoint NUEVO ---
@router.delete("/{factura_id}/items/{producto_id}", response_model=List[schemas.DetalleFacturaItemOut])
async def quitar_item_factura(
    factura_id: int,
    producto_id: int,
    db: AsyncSession = Depends(get_session)
):
    """
    Quita un item de la factura llamando al SP 'sp_quitar_item_detalle'.
    Este SP restituye el stock y maneja la transacción.
    """
    try:
        sp_query = text("CALL sp_quitar_item_detalle(:facturaID, :productoID)")
        
        result = await db.execute(sp_query, {
            "facturaID": factura_id, 
            "productoID": producto_id
        })
        
        # El SP devuelve el detalle actualizado
        sp_response = result.mappings().all()
        await db.commit()
        
        return sp_response
        
    except SQLAlchemyError as e:
        await db.rollback()
        raise HTTPException(status_code=500, detail=f"Error de base de datos: {str(e)}")


# Endpoint para obtener el detalle de una factura específica (¡ESTE ESTABA PERFECTO!)
@router.get("/{factura_id}/detalle", response_model=List[schemas.DetalleFacturaItemOut])
async def detalle_factura(factura_id: int, db: AsyncSession = Depends(get_session)):
    """
    REPORTE CON INNER JOIN:
    Devuelve el detalle completo de una factura, uniendo con la tabla de productos.
    """
    query = text("""
        SELECT 
            d.producto_id, 
            CONCAT(p.nombre, ' ', p.descripcion) AS nombre, 
            d.cantidad, 
            d.precio, 
            (d.cantidad * d.precio) AS importe
        FROM detalle d
        INNER JOIN productos p ON p.id = d.producto_id
        WHERE d.factura_id = :f_id
    """)
    
    result = await db.execute(query, {"f_id": factura_id})
    items = result.mappings().all()
    
    if not items:
        # No es un error, puede ser una factura nueva sin items
        return []
        
    return items

# Endpoint para reporte de ventas por cliente (¡ESTE ESTABA PERFECTO!)
@router.get("/reporte/ventas-por-cliente", response_model=list[schemas.ReporteVentasClienteOut])
async def reporte_ventas_cliente(db: AsyncSession = Depends(get_session)):
    """
    REPORTE CON GROUP BY E INNER JOIN:
    Devuelve el total comprado agrupado por cliente.
    """
    query = text("""
        SELECT 
            c.id AS cliente_id,
            c.nombre,
            c.apellido,
            SUM(d.cantidad * d.precio) AS total_comprado
        FROM factura f
        INNER JOIN clientes c ON c.id = f.cliente_id
        INNER JOIN detalle d ON d.factura_id = f.id
        GROUP BY c.id, c.nombre, c.apellido
        ORDER BY total_comprado DESC
    """)
    
    result = await db.execute(query)
    reporte = result.mappings().all()
    
    return reporte

# --- Endpoint NUEVO ---
@router.get("/reporte/clientes-sin-compras", response_model=list[schemas.ClienteOut])
async def reporte_clientes_sin_compras(db: AsyncSession = Depends(get_session)):
    """
    REPORTE CON SUBCONSULTA: (Cumple requisito del TP)
    Obtiene una lista de clientes que no tienen ninguna factura asociada.
    """
    
    query = text("""
        SELECT * FROM clientes 
        WHERE id NOT IN (SELECT DISTINCT cliente_id FROM factura);
    """)
    
    result = await db.execute(query)
    clientes_sin_compras = result.mappings().all()
    
    return clientes_sin_compras