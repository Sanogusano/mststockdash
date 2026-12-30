export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      _tmp_arch: {
        Row: {
          aj: number | null
          sku: string | null
        }
        ComputedFields: never
        Insert: {
          aj?: number | null
          sku?: string | null
        }
        Update: {
          aj?: number | null
          sku?: string | null
        }
        Relationships: []
      }
      _tmp_c3: {
        Row: {
          ajuste: number | null
          detalle: string | null
          estado: string | null
          ns_disponible: number | null
          on_hand_objetivo: number | null
          product_id: string | null
          producto: string | null
          shopify_comprometido: number | null
          shopify_on_hand: number | null
          sku: string | null
          uds_descontadas_ns: number | null
          uds_sin_descontar_ns: number | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          ajuste?: number | null
          detalle?: string | null
          estado?: string | null
          ns_disponible?: number | null
          on_hand_objetivo?: number | null
          product_id?: string | null
          producto?: string | null
          shopify_comprometido?: number | null
          shopify_on_hand?: number | null
          sku?: string | null
          uds_descontadas_ns?: number | null
          uds_sin_descontar_ns?: number | null
          variant_id?: string | null
        }
        Update: {
          ajuste?: number | null
          detalle?: string | null
          estado?: string | null
          ns_disponible?: number | null
          on_hand_objetivo?: number | null
          product_id?: string | null
          producto?: string | null
          shopify_comprometido?: number | null
          shopify_on_hand?: number | null
          sku?: string | null
          uds_descontadas_ns?: number | null
          uds_sin_descontar_ns?: number | null
          variant_id?: string | null
        }
        Relationships: []
      }
      addi_liquidaciones: {
        Row: {
          created_at: string | null
          descuento_addi: number | null
          descuento_comercio: number | null
          email_vendedor: string | null
          estado_pago: string | null
          fecha_cancelacion: string | null
          fecha_pago: string | null
          fecha_venta: string | null
          id: string
          id_pedido: string | null
          id_reporte: string | null
          iva: number | null
          nombre_aliado: string | null
          nombre_tienda: string | null
          rete_fuente: number | null
          rete_ica: number | null
          rete_iva: number | null
          shopify_order_id: string | null
          tarifa_addi_shop: number | null
          tarifa_intermediacion: number | null
          tarifa_marketplace: number | null
          tipo_de_venta: string | null
          total_a_pagar: number | null
          total_cancelaciones: number | null
          total_impuestos: number | null
          total_tarifas: number | null
          total_ventas: number | null
          valor_neto: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          descuento_addi?: number | null
          descuento_comercio?: number | null
          email_vendedor?: string | null
          estado_pago?: string | null
          fecha_cancelacion?: string | null
          fecha_pago?: string | null
          fecha_venta?: string | null
          id?: string
          id_pedido?: string | null
          id_reporte?: string | null
          iva?: number | null
          nombre_aliado?: string | null
          nombre_tienda?: string | null
          rete_fuente?: number | null
          rete_ica?: number | null
          rete_iva?: number | null
          shopify_order_id?: string | null
          tarifa_addi_shop?: number | null
          tarifa_intermediacion?: number | null
          tarifa_marketplace?: number | null
          tipo_de_venta?: string | null
          total_a_pagar?: number | null
          total_cancelaciones?: number | null
          total_impuestos?: number | null
          total_tarifas?: number | null
          total_ventas?: number | null
          valor_neto?: number | null
        }
        Update: {
          created_at?: string | null
          descuento_addi?: number | null
          descuento_comercio?: number | null
          email_vendedor?: string | null
          estado_pago?: string | null
          fecha_cancelacion?: string | null
          fecha_pago?: string | null
          fecha_venta?: string | null
          id?: string
          id_pedido?: string | null
          id_reporte?: string | null
          iva?: number | null
          nombre_aliado?: string | null
          nombre_tienda?: string | null
          rete_fuente?: number | null
          rete_ica?: number | null
          rete_iva?: number | null
          shopify_order_id?: string | null
          tarifa_addi_shop?: number | null
          tarifa_intermediacion?: number | null
          tarifa_marketplace?: number | null
          tipo_de_venta?: string | null
          total_a_pagar?: number | null
          total_cancelaciones?: number | null
          total_impuestos?: number | null
          total_tarifas?: number | null
          total_ventas?: number | null
          valor_neto?: number | null
        }
        Relationships: []
      }
      addi_tienda_mapeo: {
        Row: {
          created_at: string | null
          location_id: string
          nombre_tienda_addi: string
          notas: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          location_id: string
          nombre_tienda_addi: string
          notas?: string | null
        }
        Update: {
          created_at?: string | null
          location_id?: string
          nombre_tienda_addi?: string
          notas?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "addi_tienda_mapeo_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "addi_tienda_mapeo_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "v_locations_allocation_config"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "addi_tienda_mapeo_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "v_ubicaciones_gestion"
            referencedColumns: ["location_id"]
          },
        ]
      }
      addi_transactions: {
        Row: {
          canal: string | null
          cc: string | null
          conciliado: boolean | null
          created_at: string | null
          cruce_candidato_order_id: string | null
          cruce_estado: string | null
          email_vendedor: string | null
          estado: string | null
          fecha_creacion: string | null
          id: string
          id_credito: string | null
          id_orden: string | null
          id_transaccion: string | null
          monto: number | null
          nombre_cliente: string | null
          nombre_tienda: string | null
          shopify_order_id: string | null
          sub_estado: string | null
          tipo_de_venta: string | null
        }
        ComputedFields: never
        Insert: {
          canal?: string | null
          cc?: string | null
          conciliado?: boolean | null
          created_at?: string | null
          cruce_candidato_order_id?: string | null
          cruce_estado?: string | null
          email_vendedor?: string | null
          estado?: string | null
          fecha_creacion?: string | null
          id?: string
          id_credito?: string | null
          id_orden?: string | null
          id_transaccion?: string | null
          monto?: number | null
          nombre_cliente?: string | null
          nombre_tienda?: string | null
          shopify_order_id?: string | null
          sub_estado?: string | null
          tipo_de_venta?: string | null
        }
        Update: {
          canal?: string | null
          cc?: string | null
          conciliado?: boolean | null
          created_at?: string | null
          cruce_candidato_order_id?: string | null
          cruce_estado?: string | null
          email_vendedor?: string | null
          estado?: string | null
          fecha_creacion?: string | null
          id?: string
          id_credito?: string | null
          id_orden?: string | null
          id_transaccion?: string | null
          monto?: number | null
          nombre_cliente?: string | null
          nombre_tienda?: string | null
          shopify_order_id?: string | null
          sub_estado?: string | null
          tipo_de_venta?: string | null
        }
        Relationships: []
      }
      addi_upload_history: {
        Row: {
          cruzados: number
          detalle: Json | null
          errores: number
          id: string
          nombre_archivo: string
          sin_cruce: number
          tipo: string
          total_registros: number
          uploaded_at: string
          uploaded_by: string | null
          uploaded_by_email: string | null
        }
        ComputedFields: never
        Insert: {
          cruzados?: number
          detalle?: Json | null
          errores?: number
          id?: string
          nombre_archivo: string
          sin_cruce?: number
          tipo: string
          total_registros?: number
          uploaded_at?: string
          uploaded_by?: string | null
          uploaded_by_email?: string | null
        }
        Update: {
          cruzados?: number
          detalle?: Json | null
          errores?: number
          id?: string
          nombre_archivo?: string
          sin_cruce?: number
          tipo?: string
          total_registros?: number
          uploaded_at?: string
          uploaded_by?: string | null
          uploaded_by_email?: string | null
        }
        Relationships: []
      }
      ajuste_facturacion_doc: {
        Row: {
          cuadra: boolean | null
          diferencia: number | null
          fecha: string | null
          memo: string | null
          ns_id: number | null
          pedidos: string[]
          pedidos_sin_factura: number | null
          sincronizado_en: string
          suma_diferencias: number | null
          tipo: string
          total_con_iva: number | null
          tranid: string
          validado_en: string | null
        }
        ComputedFields: never
        Insert: {
          cuadra?: boolean | null
          diferencia?: number | null
          fecha?: string | null
          memo?: string | null
          ns_id?: number | null
          pedidos?: string[]
          pedidos_sin_factura?: number | null
          sincronizado_en?: string
          suma_diferencias?: number | null
          tipo: string
          total_con_iva?: number | null
          tranid: string
          validado_en?: string | null
        }
        Update: {
          cuadra?: boolean | null
          diferencia?: number | null
          fecha?: string | null
          memo?: string | null
          ns_id?: number | null
          pedidos?: string[]
          pedidos_sin_factura?: number | null
          sincronizado_en?: string
          suma_diferencias?: number | null
          tipo?: string
          total_con_iva?: number | null
          tranid?: string
          validado_en?: string | null
        }
        Relationships: []
      }
      ajuste_facturacion_pedido: {
        Row: {
          activo: boolean
          marcado_en: string
          marcado_por: string | null
          nota: string | null
          origen: string
          pedido: string
          tranid: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          marcado_en?: string
          marcado_por?: string | null
          nota?: string | null
          origen: string
          pedido: string
          tranid: string
        }
        Update: {
          activo?: boolean
          marcado_en?: string
          marcado_por?: string | null
          nota?: string | null
          origen?: string
          pedido?: string
          tranid?: string
        }
        Relationships: []
      }
      allocation_reglas_origen: {
        Row: {
          location_id: string
          max_stock_cedible: number | null
          nota: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          location_id: string
          max_stock_cedible?: number | null
          nota?: string | null
          updated_at?: string | null
        }
        Update: {
          location_id?: string
          max_stock_cedible?: number | null
          nota?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "allocation_reglas_origen_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: true
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "allocation_reglas_origen_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: true
            referencedRelation: "v_locations_allocation_config"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "allocation_reglas_origen_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: true
            referencedRelation: "v_ubicaciones_gestion"
            referencedColumns: ["location_id"]
          },
        ]
      }
      allocation_runs: {
        Row: {
          destino_location_id: string
          destino_netsuite_id: number | null
          empleado: string
          fecha_traslado: string
          generated_at: string
          generated_by: string | null
          generated_by_user_id: string | null
          id: string
          id_externo: string
          lineas_json: NonNullable<Json>
          origen_location_id: string
          origen_netsuite_id: number | null
          snapshot_id: string | null
          status: string
          subsidiaria: number
          total_lineas: number
          total_unidades: number
        }
        ComputedFields: never
        Insert: {
          destino_location_id: string
          destino_netsuite_id?: number | null
          empleado: string
          fecha_traslado: string
          generated_at?: string
          generated_by?: string | null
          generated_by_user_id?: string | null
          id?: string
          id_externo: string
          lineas_json: NonNullable<Json>
          origen_location_id: string
          origen_netsuite_id?: number | null
          snapshot_id?: string | null
          status?: string
          subsidiaria?: number
          total_lineas: number
          total_unidades: number
        }
        Update: {
          destino_location_id?: string
          destino_netsuite_id?: number | null
          empleado?: string
          fecha_traslado?: string
          generated_at?: string
          generated_by?: string | null
          generated_by_user_id?: string | null
          id?: string
          id_externo?: string
          lineas_json?: NonNullable<Json>
          origen_location_id?: string
          origen_netsuite_id?: number | null
          snapshot_id?: string | null
          status?: string
          subsidiaria?: number
          total_lineas?: number
          total_unidades?: number
        }
        Relationships: [
          {
            foreignKeyName: "allocation_runs_destino_location_id_fkey"
            columns: ["destino_location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "allocation_runs_destino_location_id_fkey"
            columns: ["destino_location_id"]
            isOneToOne: false
            referencedRelation: "v_locations_allocation_config"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "allocation_runs_destino_location_id_fkey"
            columns: ["destino_location_id"]
            isOneToOne: false
            referencedRelation: "v_ubicaciones_gestion"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "allocation_runs_generated_by_fkey"
            columns: ["generated_by"]
            isOneToOne: false
            referencedRelation: "v_usuarios_gestion"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "allocation_runs_generated_by_user_id_fkey"
            columns: ["generated_by_user_id"]
            isOneToOne: false
            referencedRelation: "v_usuarios_gestion"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "allocation_runs_origen_location_id_fkey"
            columns: ["origen_location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "allocation_runs_origen_location_id_fkey"
            columns: ["origen_location_id"]
            isOneToOne: false
            referencedRelation: "v_locations_allocation_config"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "allocation_runs_origen_location_id_fkey"
            columns: ["origen_location_id"]
            isOneToOne: false
            referencedRelation: "v_ubicaciones_gestion"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "allocation_runs_snapshot_id_fkey"
            columns: ["snapshot_id"]
            isOneToOne: false
            referencedRelation: "netsuite_inventory_snapshots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "allocation_runs_snapshot_id_fkey"
            columns: ["snapshot_id"]
            isOneToOne: false
            referencedRelation: "v_inv_ejec_base"
            referencedColumns: ["snapshot_id"]
          },
        ]
      }
      bk_incentivo_liquidaciones_20261104: {
        Row: {
          cumple_meta: boolean | null
          id: string | null
          incentivo_id: string | null
          location_id: string | null
          monto_ganado: number | null
          progreso_actual: Json | null
          ultima_actualizacion: string | null
          vendedor_id: string | null
        }
        ComputedFields: never
        Insert: {
          cumple_meta?: boolean | null
          id?: string | null
          incentivo_id?: string | null
          location_id?: string | null
          monto_ganado?: number | null
          progreso_actual?: Json | null
          ultima_actualizacion?: string | null
          vendedor_id?: string | null
        }
        Update: {
          cumple_meta?: boolean | null
          id?: string | null
          incentivo_id?: string | null
          location_id?: string | null
          monto_ganado?: number | null
          progreso_actual?: Json | null
          ultima_actualizacion?: string | null
          vendedor_id?: string | null
        }
        Relationships: []
      }
      bk_reportes_vendedor_20261104: {
        Row: {
          f: string | null
          filas: number | null
          uds: number | null
          venta: number | null
        }
        ComputedFields: never
        Insert: {
          f?: string | null
          filas?: number | null
          uds?: number | null
          venta?: number | null
        }
        Update: {
          f?: string | null
          filas?: number | null
          uds?: number | null
          venta?: number | null
        }
        Relationships: []
      }
      bk_staff_members_20261104: {
        Row: {
          canal: string | null
          created_at: string | null
          email: string | null
          id: string | null
          is_active: boolean | null
          location_id: string | null
          netsuite_employee_id: string | null
          nombre: string | null
          rol: string | null
          shopify_user_id: string | null
          tipo_contrato: string | null
          updated_at: string | null
          zona: string | null
        }
        ComputedFields: never
        Insert: {
          canal?: string | null
          created_at?: string | null
          email?: string | null
          id?: string | null
          is_active?: boolean | null
          location_id?: string | null
          netsuite_employee_id?: string | null
          nombre?: string | null
          rol?: string | null
          shopify_user_id?: string | null
          tipo_contrato?: string | null
          updated_at?: string | null
          zona?: string | null
        }
        Update: {
          canal?: string | null
          created_at?: string | null
          email?: string | null
          id?: string | null
          is_active?: boolean | null
          location_id?: string | null
          netsuite_employee_id?: string | null
          nombre?: string | null
          rol?: string | null
          shopify_user_id?: string | null
          tipo_contrato?: string | null
          updated_at?: string | null
          zona?: string | null
        }
        Relationships: []
      }
      bk_vendedores_netsuite_20261104: {
        Row: {
          activo: boolean | null
          actualizado_en: string | null
          codigo_cajero: string | null
          creado_en: string | null
          es_vendedor: boolean | null
          id: number | null
          netsuite_employee_id: string | null
          nombre: string | null
          staff_member_id: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean | null
          actualizado_en?: string | null
          codigo_cajero?: string | null
          creado_en?: string | null
          es_vendedor?: boolean | null
          id?: number | null
          netsuite_employee_id?: string | null
          nombre?: string | null
          staff_member_id?: string | null
        }
        Update: {
          activo?: boolean | null
          actualizado_en?: string | null
          codigo_cajero?: string | null
          creado_en?: string | null
          es_vendedor?: boolean | null
          id?: number | null
          netsuite_employee_id?: string | null
          nombre?: string | null
          staff_member_id?: string | null
        }
        Relationships: []
      }
      bkp_the_ten_20260730: {
        Row: {
          collection_season: string | null
          product_id: string | null
          sku: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          collection_season?: string | null
          product_id?: string | null
          sku?: string | null
          variant_id?: string | null
        }
        Update: {
          collection_season?: string | null
          product_id?: string | null
          sku?: string | null
          variant_id?: string | null
        }
        Relationships: []
      }
      budget_expenses: {
        Row: {
          category: string
          created_at: string | null
          estimated_amount: number
          id: string
          location_id: string | null
          month_year: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string | null
          estimated_amount: number
          id?: string
          location_id?: string | null
          month_year: string
        }
        Update: {
          category?: string
          created_at?: string | null
          estimated_amount?: number
          id?: string
          location_id?: string | null
          month_year?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_expenses_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "budget_expenses_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "v_locations_allocation_config"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "budget_expenses_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "v_ubicaciones_gestion"
            referencedColumns: ["location_id"]
          },
        ]
      }
      budget_goals: {
        Row: {
          created_at: string | null
          goal_amount: number
          id: string
          location_id: string | null
          month_year: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          goal_amount: number
          id?: string
          location_id?: string | null
          month_year: string
        }
        Update: {
          created_at?: string | null
          goal_amount?: number
          id?: string
          location_id?: string | null
          month_year?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_goals_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "budget_goals_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "v_locations_allocation_config"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "budget_goals_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "v_ubicaciones_gestion"
            referencedColumns: ["location_id"]
          },
        ]
      }
      campana_ps26_entrada: {
        Row: {
          coleccion: string | null
          inventario: number | null
          sku: string
        }
        ComputedFields: never
        Insert: {
          coleccion?: string | null
          inventario?: number | null
          sku: string
        }
        Update: {
          coleccion?: string | null
          inventario?: number | null
          sku?: string
        }
        Relationships: []
      }
      canales_venta: {
        Row: {
          activo: boolean
          creado_en: string
          es_digital: boolean
          es_marketplace: boolean
          nombre: string
          source_name: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          creado_en?: string
          es_digital?: boolean
          es_marketplace?: boolean
          nombre: string
          source_name: string
        }
        Update: {
          activo?: boolean
          creado_en?: string
          es_digital?: boolean
          es_marketplace?: boolean
          nombre?: string
          source_name?: string
        }
        Relationships: []
      }
      catalogo_asesora_etiqueta: {
        Row: {
          actualizado_en: string
          etiqueta: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          etiqueta: string
          user_id: string
        }
        Update: {
          actualizado_en?: string
          etiqueta?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "catalogo_asesora_etiqueta_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "v_usuarios_gestion"
            referencedColumns: ["user_id"]
          },
        ]
      }
      catalogo_carritos: {
        Row: {
          actualizado_en: string
          items: NonNullable<Json>
          pedido_consecutivo: string | null
          slug: string
          token: string
          total: number
          unidades: number
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          items?: NonNullable<Json>
          pedido_consecutivo?: string | null
          slug: string
          token: string
          total?: number
          unidades?: number
        }
        Update: {
          actualizado_en?: string
          items?: NonNullable<Json>
          pedido_consecutivo?: string | null
          slug?: string
          token?: string
          total?: number
          unidades?: number
        }
        Relationships: [
          {
            foreignKeyName: "catalogo_carritos_token_fkey"
            columns: ["token"]
            isOneToOne: true
            referencedRelation: "catalogo_destinatarios"
            referencedColumns: ["token"]
          },
        ]
      }
      catalogo_compartido: {
        Row: {
          clics_whatsapp: number
          creado_en: string
          creado_por: string | null
          expira_en: string
          location_id: string | null
          product_ids: string[]
          slug: string
          stock_origen: string
          titulo: string | null
          ultima_vista: string | null
          vistas: number
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          clics_whatsapp?: number
          creado_en?: string
          creado_por?: string | null
          expira_en?: string
          location_id?: string | null
          product_ids: string[]
          slug: string
          stock_origen?: string
          titulo?: string | null
          ultima_vista?: string | null
          vistas?: number
          whatsapp?: string
        }
        Update: {
          clics_whatsapp?: number
          creado_en?: string
          creado_por?: string | null
          expira_en?: string
          location_id?: string | null
          product_ids?: string[]
          slug?: string
          stock_origen?: string
          titulo?: string | null
          ultima_vista?: string | null
          vistas?: number
          whatsapp?: string
        }
        Relationships: []
      }
      catalogo_destinatarios: {
        Row: {
          aperturas: number
          asesora: string | null
          cliente_celular: string
          cliente_nombre: string | null
          creado_en: string
          primera_apertura: string | null
          slug: string
          token: string
          ultima_apertura: string | null
        }
        ComputedFields: never
        Insert: {
          aperturas?: number
          asesora?: string | null
          cliente_celular: string
          cliente_nombre?: string | null
          creado_en?: string
          primera_apertura?: string | null
          slug: string
          token: string
          ultima_apertura?: string | null
        }
        Update: {
          aperturas?: number
          asesora?: string | null
          cliente_celular?: string
          cliente_nombre?: string | null
          creado_en?: string
          primera_apertura?: string | null
          slug?: string
          token?: string
          ultima_apertura?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "catalogo_destinatarios_slug_fkey"
            columns: ["slug"]
            isOneToOne: false
            referencedRelation: "catalogo_compartido"
            referencedColumns: ["slug"]
          },
        ]
      }
      catalogo_entrantes_guayabal: {
        Row: {
          actualizado_en: string
          en_camino: number
          por_despachar: number
          sku: string
          traslados: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          en_camino?: number
          por_despachar?: number
          sku: string
          traslados?: string | null
        }
        Update: {
          actualizado_en?: string
          en_camino?: number
          por_despachar?: number
          sku?: string
          traslados?: string | null
        }
        Relationships: []
      }
      catalogo_pedidos: {
        Row: {
          actualizado_en: string
          asesora: string | null
          cliente_celular: string
          cliente_email: string
          cliente_nombre: string
          consecutivo: string
          creado_en: string
          estado: string
          id: number
          items: NonNullable<Json>
          notas: string | null
          shopify_draft_id: string | null
          shopify_draft_name: string | null
          shopify_invoice_url: string | null
          slug: string
          total: number
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          asesora?: string | null
          cliente_celular: string
          cliente_email: string
          cliente_nombre: string
          consecutivo?: string
          creado_en?: string
          estado?: string
          id?: number
          items: NonNullable<Json>
          notas?: string | null
          shopify_draft_id?: string | null
          shopify_draft_name?: string | null
          shopify_invoice_url?: string | null
          slug: string
          total: number
        }
        Update: {
          actualizado_en?: string
          asesora?: string | null
          cliente_celular?: string
          cliente_email?: string
          cliente_nombre?: string
          consecutivo?: string
          creado_en?: string
          estado?: string
          id?: number
          items?: NonNullable<Json>
          notas?: string | null
          shopify_draft_id?: string | null
          shopify_draft_name?: string | null
          shopify_invoice_url?: string | null
          slug?: string
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "catalogo_pedidos_slug_fkey"
            columns: ["slug"]
            isOneToOne: false
            referencedRelation: "catalogo_compartido"
            referencedColumns: ["slug"]
          },
        ]
      }
      catalogo_stock_guayabal: {
        Row: {
          actualizado_en: string
          comprometido: number
          disponible: number
          en_mano: number
          inventory_item_id: string | null
          sku: string
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          comprometido?: number
          disponible?: number
          en_mano?: number
          inventory_item_id?: string | null
          sku: string
        }
        Update: {
          actualizado_en?: string
          comprometido?: number
          disponible?: number
          en_mano?: number
          inventory_item_id?: string | null
          sku?: string
        }
        Relationships: []
      }
      catalogo_stock_showroom: {
        Row: {
          actualizado_en: string
          comprometido: number
          disponible: number
          en_mano: number
          item_id: number | null
          sku: string
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          comprometido?: number
          disponible?: number
          en_mano?: number
          item_id?: number | null
          sku: string
        }
        Update: {
          actualizado_en?: string
          comprometido?: number
          disponible?: number
          en_mano?: number
          item_id?: number | null
          sku?: string
        }
        Relationships: []
      }
      catalogo_stock_tienda: {
        Row: {
          actualizado_en: string
          comprometido: number
          disponible: number
          en_mano: number
          item_id: number | null
          location_id: string
          sku: string
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          comprometido?: number
          disponible?: number
          en_mano?: number
          item_id?: number | null
          location_id: string
          sku: string
        }
        Update: {
          actualizado_en?: string
          comprometido?: number
          disponible?: number
          en_mano?: number
          item_id?: number | null
          location_id?: string
          sku?: string
        }
        Relationships: []
      }
      categoria_padre_map: {
        Row: {
          categoria_padre: string
          category: string
          nota: string | null
        }
        ComputedFields: never
        Insert: {
          categoria_padre: string
          category: string
          nota?: string | null
        }
        Update: {
          categoria_padre?: string
          category?: string
          nota?: string | null
        }
        Relationships: []
      }
      category_mapping: {
        Row: {
          category_clean: string
          category_raw: string
        }
        ComputedFields: never
        Insert: {
          category_clean: string
          category_raw: string
        }
        Update: {
          category_clean?: string
          category_raw?: string
        }
        Relationships: []
      }
      cliente_identidades: {
        Row: {
          cliente_id: string
          creado_en: string
          fuente: string
          id_externo: string
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          creado_en?: string
          fuente: string
          id_externo: string
        }
        Update: {
          cliente_id?: string
          creado_en?: string
          fuente?: string
          id_externo?: string
        }
        Relationships: [
          {
            foreignKeyName: "cliente_identidades_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      clientes: {
        Row: {
          actualizado_en: string | null
          autoriza_datos: boolean | null
          ciudad: string | null
          creado_en: string
          departamento: string | null
          digito_verificacion: string | null
          documento: string | null
          documento_tipo: string | null
          email: string | null
          id: string
          nombre: string | null
          ns_modificado_en: string | null
          telefono: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string | null
          autoriza_datos?: boolean | null
          ciudad?: string | null
          creado_en?: string
          departamento?: string | null
          digito_verificacion?: string | null
          documento?: string | null
          documento_tipo?: string | null
          email?: string | null
          id?: string
          nombre?: string | null
          ns_modificado_en?: string | null
          telefono?: string | null
        }
        Update: {
          actualizado_en?: string | null
          autoriza_datos?: boolean | null
          ciudad?: string | null
          creado_en?: string
          departamento?: string | null
          digito_verificacion?: string | null
          documento?: string | null
          documento_tipo?: string | null
          email?: string | null
          id?: string
          nombre?: string | null
          ns_modificado_en?: string | null
          telefono?: string | null
        }
        Relationships: []
      }
      clientes_ns_shopify: {
        Row: {
          actualizado_en: string | null
          apellido: string | null
          ciudad: string | null
          creado_en: string | null
          documento: string | null
          email: string | null
          estado: string
          motivo: string | null
          nombre: string | null
          ns_creado: string | null
          ns_id: number
          puntos: number | null
          shopify_customer_id: string | null
          telefono: string | null
          valor_compras: number | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string | null
          apellido?: string | null
          ciudad?: string | null
          creado_en?: string | null
          documento?: string | null
          email?: string | null
          estado?: string
          motivo?: string | null
          nombre?: string | null
          ns_creado?: string | null
          ns_id: number
          puntos?: number | null
          shopify_customer_id?: string | null
          telefono?: string | null
          valor_compras?: number | null
        }
        Update: {
          actualizado_en?: string | null
          apellido?: string | null
          ciudad?: string | null
          creado_en?: string | null
          documento?: string | null
          email?: string | null
          estado?: string
          motivo?: string | null
          nombre?: string | null
          ns_creado?: string | null
          ns_id?: number
          puntos?: number | null
          shopify_customer_id?: string | null
          telefono?: string | null
          valor_compras?: number | null
        }
        Relationships: []
      }
      codigos_postales: {
        Row: {
          codigo_dane: string
          codigo_postal: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          codigo_dane: string
          codigo_postal: string
          tipo: string
        }
        Update: {
          codigo_dane?: string
          codigo_postal?: string
          tipo?: string
        }
        Relationships: []
      }
      coleccion_no_remapear: {
        Row: {
          collection_season: string
          creado_en: string
          motivo: string | null
        }
        ComputedFields: never
        Insert: {
          collection_season: string
          creado_en?: string
          motivo?: string | null
        }
        Update: {
          collection_season?: string
          creado_en?: string
          motivo?: string | null
        }
        Relationships: []
      }
      collection_calendar: {
        Row: {
          anio: number | null
          coleccion: string
          confiable: boolean | null
          orden: number | null
          tipo: string | null
        }
        ComputedFields: never
        Insert: {
          anio?: number | null
          coleccion: string
          confiable?: boolean | null
          orden?: number | null
          tipo?: string | null
        }
        Update: {
          anio?: number | null
          coleccion?: string
          confiable?: boolean | null
          orden?: number | null
          tipo?: string | null
        }
        Relationships: []
      }
      color_mapping: {
        Row: {
          color_hex: string
          familia_color: string
        }
        ComputedFields: never
        Insert: {
          color_hex: string
          familia_color: string
        }
        Update: {
          color_hex?: string
          familia_color?: string
        }
        Relationships: []
      }
      commission_batches: {
        Row: {
          anio: number
          aprobado_at: string | null
          aprobado_por: string | null
          creado_por: string | null
          created_at: string | null
          estado: string | null
          id: string
          mes: number
          reglas: NonNullable<Json>
          rol: string
        }
        ComputedFields: never
        Insert: {
          anio: number
          aprobado_at?: string | null
          aprobado_por?: string | null
          creado_por?: string | null
          created_at?: string | null
          estado?: string | null
          id?: string
          mes: number
          reglas: NonNullable<Json>
          rol: string
        }
        Update: {
          anio?: number
          aprobado_at?: string | null
          aprobado_por?: string | null
          creado_por?: string | null
          created_at?: string | null
          estado?: string | null
          id?: string
          mes?: number
          reglas?: NonNullable<Json>
          rol?: string
        }
        Relationships: []
      }
      commission_scale_templates: {
        Row: {
          created_at: string | null
          id: string
          is_default: boolean | null
          nombre: string
          reglas: NonNullable<Json>
          rol: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          is_default?: boolean | null
          nombre: string
          reglas: NonNullable<Json>
          rol: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_default?: boolean | null
          nombre?: string
          reglas?: NonNullable<Json>
          rol?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      commission_settlements: {
        Row: {
          anio: number
          aprobado_at: string | null
          aprobado_por: string | null
          batch_id: string | null
          created_at: string | null
          devoluciones: number | null
          estado: string | null
          id: string
          mes: number
          monto_comision: number | null
          pct_comision_aplicado: number | null
          pct_cumplimiento: number | null
          presupuesto: number | null
          staff_id: string
          updated_at: string | null
          venta_facturada: number | null
          venta_neta_comisionable: number | null
        }
        ComputedFields: never
        Insert: {
          anio: number
          aprobado_at?: string | null
          aprobado_por?: string | null
          batch_id?: string | null
          created_at?: string | null
          devoluciones?: number | null
          estado?: string | null
          id?: string
          mes: number
          monto_comision?: number | null
          pct_comision_aplicado?: number | null
          pct_cumplimiento?: number | null
          presupuesto?: number | null
          staff_id: string
          updated_at?: string | null
          venta_facturada?: number | null
          venta_neta_comisionable?: number | null
        }
        Update: {
          anio?: number
          aprobado_at?: string | null
          aprobado_por?: string | null
          batch_id?: string | null
          created_at?: string | null
          devoluciones?: number | null
          estado?: string | null
          id?: string
          mes?: number
          monto_comision?: number | null
          pct_comision_aplicado?: number | null
          pct_cumplimiento?: number | null
          presupuesto?: number | null
          staff_id?: string
          updated_at?: string | null
          venta_facturada?: number | null
          venta_neta_comisionable?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "commission_settlements_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "commission_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commission_settlements_staff_id_fkey"
            columns: ["staff_id"]
            isOneToOne: false
            referencedRelation: "staff_members"
            referencedColumns: ["id"]
          },
        ]
      }
      conciliacion_netsuite_log: {
        Row: {
          aplicado: boolean
          ejecutado_en: string
          id: number
          location_id: string
          ns_snapshot_id: string | null
          qty_netsuite: number | null
          qty_shopify_antes: number | null
          sku: string | null
          snapshot_date: string
          tipo: string
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          aplicado: boolean
          ejecutado_en?: string
          id?: never
          location_id: string
          ns_snapshot_id?: string | null
          qty_netsuite?: number | null
          qty_shopify_antes?: number | null
          sku?: string | null
          snapshot_date: string
          tipo: string
          variant_id: string
        }
        Update: {
          aplicado?: boolean
          ejecutado_en?: string
          id?: never
          location_id?: string
          ns_snapshot_id?: string | null
          qty_netsuite?: number | null
          qty_shopify_antes?: number | null
          sku?: string | null
          snapshot_date?: string
          tipo?: string
          variant_id?: string
        }
        Relationships: []
      }
      crm_activaciones: {
        Row: {
          activa: boolean
          creado_en: string
          creado_por: string | null
          id: number
          nombre: string
        }
        ComputedFields: never
        Insert: {
          activa?: boolean
          creado_en?: string
          creado_por?: string | null
          id?: number
          nombre: string
        }
        Update: {
          activa?: boolean
          creado_en?: string
          creado_por?: string | null
          id?: number
          nombre?: string
        }
        Relationships: []
      }
      crm_cliente_shopify: {
        Row: {
          acepta_email: boolean
          actualizado_en: string
          celular: string | null
          email: string | null
          nombre: string | null
          shopify_customer_id: string
        }
        ComputedFields: never
        Insert: {
          acepta_email?: boolean
          actualizado_en?: string
          celular?: string | null
          email?: string | null
          nombre?: string | null
          shopify_customer_id: string
        }
        Update: {
          acepta_email?: boolean
          actualizado_en?: string
          celular?: string | null
          email?: string | null
          nombre?: string | null
          shopify_customer_id?: string
        }
        Relationships: []
      }
      crm_cliente_tienda: {
        Row: {
          celular: string
          compras: number
          location_id: string
          ultima_compra: string | null
          valor: number
        }
        ComputedFields: never
        Insert: {
          celular: string
          compras?: number
          location_id: string
          ultima_compra?: string | null
          valor?: number
        }
        Update: {
          celular?: string
          compras?: number
          location_id?: string
          ultima_compra?: string | null
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "crm_cliente_tienda_celular_fkey"
            columns: ["celular"]
            isOneToOne: false
            referencedRelation: "crm_clientes"
            referencedColumns: ["celular"]
          },
        ]
      }
      crm_clientes: {
        Row: {
          actualizado_en: string
          celular: string
          compras_online: number
          compras_tienda: number
          email: string | null
          netsuite_entity_id: string | null
          nombre: string | null
          shopify_customer_id: string | null
          suscrito: boolean
          ticket_tienda: number
          ultima_compra: string | null
          ultima_compra_tienda: string | null
          ultimo_producto: string | null
          valor_tienda: number
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          celular: string
          compras_online?: number
          compras_tienda?: number
          email?: string | null
          netsuite_entity_id?: string | null
          nombre?: string | null
          shopify_customer_id?: string | null
          suscrito?: boolean
          ticket_tienda?: number
          ultima_compra?: string | null
          ultima_compra_tienda?: string | null
          ultimo_producto?: string | null
          valor_tienda?: number
        }
        Update: {
          actualizado_en?: string
          celular?: string
          compras_online?: number
          compras_tienda?: number
          email?: string | null
          netsuite_entity_id?: string | null
          nombre?: string | null
          shopify_customer_id?: string | null
          suscrito?: boolean
          ticket_tienda?: number
          ultima_compra?: string | null
          ultima_compra_tienda?: string | null
          ultimo_producto?: string | null
          valor_tienda?: number
        }
        Relationships: []
      }
      crm_config_tienda: {
        Row: {
          activo: boolean
          cooldown_dias: number
          dias_sin_compra: number
          intervalo_min_seg: number
          location_id: string
          max_bono: number
          max_compras_tienda: number
          max_dia: number
          max_hora: number
          max_ia_dia: number
          max_ticket: number
          whatsapp: string
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          cooldown_dias?: number
          dias_sin_compra?: number
          intervalo_min_seg?: number
          location_id: string
          max_bono?: number
          max_compras_tienda?: number
          max_dia?: number
          max_hora?: number
          max_ia_dia?: number
          max_ticket?: number
          whatsapp: string
        }
        Update: {
          activo?: boolean
          cooldown_dias?: number
          dias_sin_compra?: number
          intervalo_min_seg?: number
          location_id?: string
          max_bono?: number
          max_compras_tienda?: number
          max_dia?: number
          max_hora?: number
          max_ia_dia?: number
          max_ticket?: number
          whatsapp?: string
        }
        Relationships: []
      }
      crm_contactos: {
        Row: {
          anulado_en: string | null
          anulado_por: string | null
          asesora: string | null
          asesora_email: string | null
          asesora_nombre: string | null
          bono_valor: number | null
          catalogo_slug: string | null
          celular: string | null
          celular_prueba: string | null
          compra_minima: number | null
          destinatario_token: string | null
          enfoque: string | null
          enviado_en: string
          es_prueba: boolean
          id: number
          instruccion_especial: string | null
          location_id: string
          mensaje: string | null
          pieza_id: string | null
        }
        ComputedFields: never
        Insert: {
          anulado_en?: string | null
          anulado_por?: string | null
          asesora?: string | null
          asesora_email?: string | null
          asesora_nombre?: string | null
          bono_valor?: number | null
          catalogo_slug?: string | null
          celular?: string | null
          celular_prueba?: string | null
          compra_minima?: number | null
          destinatario_token?: string | null
          enfoque?: string | null
          enviado_en?: string
          es_prueba?: boolean
          id?: number
          instruccion_especial?: string | null
          location_id: string
          mensaje?: string | null
          pieza_id?: string | null
        }
        Update: {
          anulado_en?: string | null
          anulado_por?: string | null
          asesora?: string | null
          asesora_email?: string | null
          asesora_nombre?: string | null
          bono_valor?: number | null
          catalogo_slug?: string | null
          celular?: string | null
          celular_prueba?: string | null
          compra_minima?: number | null
          destinatario_token?: string | null
          enfoque?: string | null
          enviado_en?: string
          es_prueba?: boolean
          id?: number
          instruccion_especial?: string | null
          location_id?: string
          mensaje?: string | null
          pieza_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "crm_contactos_celular_fkey"
            columns: ["celular"]
            isOneToOne: false
            referencedRelation: "crm_clientes"
            referencedColumns: ["celular"]
          },
          {
            foreignKeyName: "crm_contactos_pieza_id_fkey"
            columns: ["pieza_id"]
            isOneToOne: false
            referencedRelation: "crm_piezas"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_ia_uso: {
        Row: {
          asesora: string | null
          celular: string | null
          creado_en: string
          id: number
          location_id: string | null
          tokens_entrada: number | null
          tokens_salida: number | null
        }
        ComputedFields: never
        Insert: {
          asesora?: string | null
          celular?: string | null
          creado_en?: string
          id?: number
          location_id?: string | null
          tokens_entrada?: number | null
          tokens_salida?: number | null
        }
        Update: {
          asesora?: string | null
          celular?: string | null
          creado_en?: string
          id?: number
          location_id?: string | null
          tokens_entrada?: number | null
          tokens_salida?: number | null
        }
        Relationships: []
      }
      crm_pedidos: {
        Row: {
          canal: string
          celular: string | null
          creado_en: string
          fuente: string
          id_cliente_externo: string | null
          location_id: string | null
          pedido_id: string
          productos: string[] | null
          total: number
        }
        ComputedFields: never
        Insert: {
          canal: string
          celular?: string | null
          creado_en: string
          fuente: string
          id_cliente_externo?: string | null
          location_id?: string | null
          pedido_id: string
          productos?: string[] | null
          total?: number
        }
        Update: {
          canal?: string
          celular?: string | null
          creado_en?: string
          fuente?: string
          id_cliente_externo?: string | null
          location_id?: string | null
          pedido_id?: string
          productos?: string[] | null
          total?: number
        }
        Relationships: []
      }
      crm_piezas: {
        Row: {
          activacion_id: number
          activo: boolean
          bytes: number
          creado_en: string
          creado_por: string | null
          creado_por_email: string | null
          descripcion: string | null
          id: string
          mes: string
          mime: string
          storage_path: string
          tipo: string
        }
        ComputedFields: never
        Insert: {
          activacion_id: number
          activo?: boolean
          bytes: number
          creado_en?: string
          creado_por?: string | null
          creado_por_email?: string | null
          descripcion?: string | null
          id?: string
          mes: string
          mime: string
          storage_path: string
          tipo: string
        }
        Update: {
          activacion_id?: number
          activo?: boolean
          bytes?: number
          creado_en?: string
          creado_por?: string | null
          creado_por_email?: string | null
          descripcion?: string | null
          id?: string
          mes?: string
          mime?: string
          storage_path?: string
          tipo?: string
        }
        Relationships: [
          {
            foreignKeyName: "crm_piezas_activacion_id_fkey"
            columns: ["activacion_id"]
            isOneToOne: false
            referencedRelation: "crm_activaciones"
            referencedColumns: ["id"]
          },
        ]
      }
      crm_segmento_cliente: {
        Row: {
          acepta_email: boolean | null
          calculado_en: string | null
          cambio_en: string | null
          canal: string | null
          ciclo: string | null
          cliente_key: string
          compras_12m: number | null
          compras_total: number | null
          dias_sin_compra: number | null
          ns_entity: string | null
          potencial: string | null
          primera_compra: string | null
          revisar: boolean | null
          segmento: string
          segmento_anterior: string | null
          shopify_customer_id: string | null
          ultima_compra: string | null
          valor_12m: number | null
          valor_actual: string | null
          valor_total: number | null
        }
        ComputedFields: never
        Insert: {
          acepta_email?: boolean | null
          calculado_en?: string | null
          cambio_en?: string | null
          canal?: string | null
          ciclo?: string | null
          cliente_key: string
          compras_12m?: number | null
          compras_total?: number | null
          dias_sin_compra?: number | null
          ns_entity?: string | null
          potencial?: string | null
          primera_compra?: string | null
          revisar?: boolean | null
          segmento: string
          segmento_anterior?: string | null
          shopify_customer_id?: string | null
          ultima_compra?: string | null
          valor_12m?: number | null
          valor_actual?: string | null
          valor_total?: number | null
        }
        Update: {
          acepta_email?: boolean | null
          calculado_en?: string | null
          cambio_en?: string | null
          canal?: string | null
          ciclo?: string | null
          cliente_key?: string
          compras_12m?: number | null
          compras_total?: number | null
          dias_sin_compra?: number | null
          ns_entity?: string | null
          potencial?: string | null
          primera_compra?: string | null
          revisar?: boolean | null
          segmento?: string
          segmento_anterior?: string | null
          shopify_customer_id?: string | null
          ultima_compra?: string | null
          valor_12m?: number | null
          valor_actual?: string | null
          valor_total?: number | null
        }
        Relationships: []
      }
      crm_segmento_historial: {
        Row: {
          ciclo: string | null
          cliente_key: string
          mes: string
          segmento: string
          valor_12m: number | null
        }
        ComputedFields: never
        Insert: {
          ciclo?: string | null
          cliente_key: string
          mes: string
          segmento: string
          valor_12m?: number | null
        }
        Update: {
          ciclo?: string | null
          cliente_key?: string
          mes?: string
          segmento?: string
          valor_12m?: number | null
        }
        Relationships: []
      }
      descuentos_tiendas: {
        Row: {
          actualizado_en: string
          bruto_sin_iva: number | null
          cod_vendedor: string | null
          descuento_sin_iva: number | null
          fecha: string
          inv_tranid: string | null
          item_id: string | null
          linea_id: string
          nota: string | null
          pct: number | null
          precio_lista_sin_iva: number | null
          producto: string | null
          sku: string | null
          so_id: number
          so_tranid: string | null
          tienda: string | null
          unidades: number | null
          vendedor: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          bruto_sin_iva?: number | null
          cod_vendedor?: string | null
          descuento_sin_iva?: number | null
          fecha: string
          inv_tranid?: string | null
          item_id?: string | null
          linea_id: string
          nota?: string | null
          pct?: number | null
          precio_lista_sin_iva?: number | null
          producto?: string | null
          sku?: string | null
          so_id: number
          so_tranid?: string | null
          tienda?: string | null
          unidades?: number | null
          vendedor?: string | null
        }
        Update: {
          actualizado_en?: string
          bruto_sin_iva?: number | null
          cod_vendedor?: string | null
          descuento_sin_iva?: number | null
          fecha?: string
          inv_tranid?: string | null
          item_id?: string | null
          linea_id?: string
          nota?: string | null
          pct?: number | null
          precio_lista_sin_iva?: number | null
          producto?: string | null
          sku?: string | null
          so_id?: number
          so_tranid?: string | null
          tienda?: string | null
          unidades?: number | null
          vendedor?: string | null
        }
        Relationships: []
      }
      descuentos_tiendas_ventas: {
        Row: {
          actualizado_en: string
          bruto_sin_iva: number | null
          fecha: string
          tienda: string
          unidades: number | null
          vendedor: string
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          bruto_sin_iva?: number | null
          fecha: string
          tienda: string
          unidades?: number | null
          vendedor: string
        }
        Update: {
          actualizado_en?: string
          bruto_sin_iva?: number | null
          fecha?: string
          tienda?: string
          unidades?: number | null
          vendedor?: string
        }
        Relationships: []
      }
      distribucion_config: {
        Row: {
          clave: string
          descripcion: string
          unidad: string | null
          valor: number
        }
        ComputedFields: never
        Insert: {
          clave: string
          descripcion: string
          unidad?: string | null
          valor: number
        }
        Update: {
          clave?: string
          descripcion?: string
          unidad?: string | null
          valor?: number
        }
        Relationships: []
      }
      distribucion_excepciones: {
        Row: {
          es_flagship: boolean
          factor_ajuste: number
          location_id: string
          nota: string | null
        }
        ComputedFields: never
        Insert: {
          es_flagship?: boolean
          factor_ajuste?: number
          location_id: string
          nota?: string | null
        }
        Update: {
          es_flagship?: boolean
          factor_ajuste?: number
          location_id?: string
          nota?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "distribucion_excepciones_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: true
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "distribucion_excepciones_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: true
            referencedRelation: "v_locations_allocation_config"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "distribucion_excepciones_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: true
            referencedRelation: "v_ubicaciones_gestion"
            referencedColumns: ["location_id"]
          },
        ]
      }
      estrategias_aplicadas: {
        Row: {
          anio: number
          aplicada_at: string
          aplicada_por: string | null
          cerrada_at: string | null
          codigo_estrategia: string
          entidad: string
          estado: string
          id: string
          mes: number
          nota: string | null
          pct_cumpl_al_aplicar: number | null
          resultado: string | null
          ritmo_dia_al_aplicar: number | null
          ticket_al_aplicar: number | null
          upt_al_aplicar: number | null
          venta_al_aplicar: number | null
        }
        ComputedFields: never
        Insert: {
          anio: number
          aplicada_at?: string
          aplicada_por?: string | null
          cerrada_at?: string | null
          codigo_estrategia: string
          entidad: string
          estado?: string
          id?: string
          mes: number
          nota?: string | null
          pct_cumpl_al_aplicar?: number | null
          resultado?: string | null
          ritmo_dia_al_aplicar?: number | null
          ticket_al_aplicar?: number | null
          upt_al_aplicar?: number | null
          venta_al_aplicar?: number | null
        }
        Update: {
          anio?: number
          aplicada_at?: string
          aplicada_por?: string | null
          cerrada_at?: string | null
          codigo_estrategia?: string
          entidad?: string
          estado?: string
          id?: string
          mes?: number
          nota?: string | null
          pct_cumpl_al_aplicar?: number | null
          resultado?: string | null
          ritmo_dia_al_aplicar?: number | null
          ticket_al_aplicar?: number | null
          upt_al_aplicar?: number | null
          venta_al_aplicar?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "estrategias_aplicadas_codigo_estrategia_fkey"
            columns: ["codigo_estrategia"]
            isOneToOne: false
            referencedRelation: "estrategias_comerciales"
            referencedColumns: ["codigo"]
          },
        ]
      }
      estrategias_comerciales: {
        Row: {
          acciones: string[]
          activa: boolean | null
          codigo: string
          descripcion: string
          esfuerzo: string
          horizonte_dias: number
          nombre: string
          orden: number
          palanca: string
          responsable: string
          riesgo_margen: number
        }
        ComputedFields: never
        Insert: {
          acciones: string[]
          activa?: boolean | null
          codigo: string
          descripcion: string
          esfuerzo: string
          horizonte_dias: number
          nombre: string
          orden: number
          palanca: string
          responsable: string
          riesgo_margen: number
        }
        Update: {
          acciones?: string[]
          activa?: boolean | null
          codigo?: string
          descripcion?: string
          esfuerzo?: string
          horizonte_dias?: number
          nombre?: string
          orden?: number
          palanca?: string
          responsable?: string
          riesgo_margen?: number
        }
        Relationships: []
      }
      eventos_venta: {
        Row: {
          activo: boolean
          actualizado_en: string
          creado_en: string
          creado_por: string | null
          fin: string
          hito_celebracion: number
          id: number
          inicio: string
          meta: number | null
          nombre: string
          sonido: boolean
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          actualizado_en?: string
          creado_en?: string
          creado_por?: string | null
          fin: string
          hito_celebracion?: number
          id?: number
          inicio: string
          meta?: number | null
          nombre: string
          sonido?: boolean
        }
        Update: {
          activo?: boolean
          actualizado_en?: string
          creado_en?: string
          creado_por?: string | null
          fin?: string
          hito_celebracion?: number
          id?: number
          inicio?: string
          meta?: number | null
          nombre?: string
          sonido?: boolean
        }
        Relationships: []
      }
      fuente_de_verdad: {
        Row: {
          campo: string
          columna: string
          fuente: string
          motivo: string
          tabla: string
        }
        ComputedFields: never
        Insert: {
          campo: string
          columna: string
          fuente: string
          motivo: string
          tabla: string
        }
        Update: {
          campo?: string
          columna?: string
          fuente?: string
          motivo?: string
          tabla?: string
        }
        Relationships: []
      }
      fuente_venta_ubicacion: {
        Row: {
          fecha_corte: string | null
          fuente: string
          location_id: string
          nota: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          fecha_corte?: string | null
          fuente?: string
          location_id: string
          nota?: string | null
          updated_at?: string
        }
        Update: {
          fecha_corte?: string | null
          fuente?: string
          location_id?: string
          nota?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fuente_venta_ubicacion_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: true
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "fuente_venta_ubicacion_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: true
            referencedRelation: "v_locations_allocation_config"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "fuente_venta_ubicacion_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: true
            referencedRelation: "v_ubicaciones_gestion"
            referencedColumns: ["location_id"]
          },
        ]
      }
      incentivo_liquidaciones: {
        Row: {
          cumple_meta: boolean | null
          id: string
          incentivo_id: string
          location_id: string | null
          monto_ganado: number | null
          progreso_actual: Json | null
          ultima_actualizacion: string | null
          vendedor_id: string | null
        }
        ComputedFields: never
        Insert: {
          cumple_meta?: boolean | null
          id?: string
          incentivo_id: string
          location_id?: string | null
          monto_ganado?: number | null
          progreso_actual?: Json | null
          ultima_actualizacion?: string | null
          vendedor_id?: string | null
        }
        Update: {
          cumple_meta?: boolean | null
          id?: string
          incentivo_id?: string
          location_id?: string | null
          monto_ganado?: number | null
          progreso_actual?: Json | null
          ultima_actualizacion?: string | null
          vendedor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "incentivo_liquidaciones_incentivo_id_fkey"
            columns: ["incentivo_id"]
            isOneToOne: false
            referencedRelation: "incentivos"
            referencedColumns: ["id"]
          },
        ]
      }
      incentivo_recompensas: {
        Row: {
          created_at: string | null
          id: string
          incentivo_id: string
          parametros_pago: NonNullable<Json>
          tipo_pago: string
          tope_maximo: number | null
          tope_minimo: number | null
          valor: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          incentivo_id: string
          parametros_pago?: NonNullable<Json>
          tipo_pago: string
          tope_maximo?: number | null
          tope_minimo?: number | null
          valor: number
        }
        Update: {
          created_at?: string | null
          id?: string
          incentivo_id?: string
          parametros_pago?: NonNullable<Json>
          tipo_pago?: string
          tope_maximo?: number | null
          tope_minimo?: number | null
          valor?: number
        }
        Relationships: [
          {
            foreignKeyName: "incentivo_recompensas_incentivo_id_fkey"
            columns: ["incentivo_id"]
            isOneToOne: false
            referencedRelation: "incentivos"
            referencedColumns: ["id"]
          },
        ]
      }
      incentivo_reglas: {
        Row: {
          created_at: string | null
          id: string
          incentivo_id: string
          parametros: Json | null
          tipo_regla: string
          valor_objetivo: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          incentivo_id: string
          parametros?: Json | null
          tipo_regla: string
          valor_objetivo: number
        }
        Update: {
          created_at?: string | null
          id?: string
          incentivo_id?: string
          parametros?: Json | null
          tipo_regla?: string
          valor_objetivo?: number
        }
        Relationships: [
          {
            foreignKeyName: "incentivo_reglas_incentivo_id_fkey"
            columns: ["incentivo_id"]
            isOneToOne: false
            referencedRelation: "incentivos"
            referencedColumns: ["id"]
          },
        ]
      }
      incentivos: {
        Row: {
          alcance: string
          created_at: string | null
          estado: string | null
          fecha_fin: string
          fecha_inicio: string
          id: string
          nombre: string
        }
        ComputedFields: never
        Insert: {
          alcance: string
          created_at?: string | null
          estado?: string | null
          fecha_fin: string
          fecha_inicio: string
          id?: string
          nombre: string
        }
        Update: {
          alcance?: string
          created_at?: string | null
          estado?: string | null
          fecha_fin?: string
          fecha_inicio?: string
          id?: string
          nombre?: string
        }
        Relationships: []
      }
      inventory_negativos_log: {
        Row: {
          available_original: number
          detectado_en: string
          id: number
          location_id: string
          snapshot_date: string
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          available_original: number
          detectado_en?: string
          id?: number
          location_id: string
          snapshot_date: string
          variant_id: string
        }
        Update: {
          available_original?: number
          detectado_en?: string
          id?: number
          location_id?: string
          snapshot_date?: string
          variant_id?: string
        }
        Relationships: []
      }
      inventory_snapshot: {
        Row: {
          available: number | null
          created_at: string | null
          id: string
          location_id: string | null
          sku: string | null
          snapshot_date: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          available?: number | null
          created_at?: string | null
          id?: string
          location_id?: string | null
          sku?: string | null
          snapshot_date?: string | null
          variant_id?: string | null
        }
        Update: {
          available?: number | null
          created_at?: string | null
          id?: string
          location_id?: string | null
          sku?: string | null
          snapshot_date?: string | null
          variant_id?: string | null
        }
        Relationships: []
      }
      inventory_sync_state: {
        Row: {
          current_page: number | null
          cursor: string | null
          id: number
          last_completed_at: string | null
          last_started_at: string | null
          status: string | null
          total_inserted: number | null
        }
        ComputedFields: never
        Insert: {
          current_page?: number | null
          cursor?: string | null
          id?: number
          last_completed_at?: string | null
          last_started_at?: string | null
          status?: string | null
          total_inserted?: number | null
        }
        Update: {
          current_page?: number | null
          cursor?: string | null
          id?: number
          last_completed_at?: string | null
          last_started_at?: string | null
          status?: string | null
          total_inserted?: number | null
        }
        Relationships: []
      }
      locations: {
        Row: {
          ciudad: string | null
          ciudad_principal: boolean | null
          created_at: string | null
          dimension_m2: number | null
          es_punto_venta: boolean | null
          is_active: boolean | null
          location_id: string
          name: string
          tipo_tienda: string | null
          zona: string | null
        }
        ComputedFields: never
        Insert: {
          ciudad?: string | null
          ciudad_principal?: boolean | null
          created_at?: string | null
          dimension_m2?: number | null
          es_punto_venta?: boolean | null
          is_active?: boolean | null
          location_id: string
          name: string
          tipo_tienda?: string | null
          zona?: string | null
        }
        Update: {
          ciudad?: string | null
          ciudad_principal?: boolean | null
          created_at?: string | null
          dimension_m2?: number | null
          es_punto_venta?: boolean | null
          is_active?: boolean | null
          location_id?: string
          name?: string
          tipo_tienda?: string | null
          zona?: string | null
        }
        Relationships: []
      }
      mayorista_cartera: {
        Row: {
          cliente_id: string
          fecha: string
          padre_id: string | null
          saldo: number
          sincronizado_en: string
          terminos: string | null
          total: number
          tranid: string
          transaction_id: string
          vencimiento: string | null
          vendedor_nombre: string | null
          vendedor_ns: string | null
        }
        ComputedFields: never
        Insert: {
          cliente_id: string
          fecha: string
          padre_id?: string | null
          saldo?: number
          sincronizado_en?: string
          terminos?: string | null
          total?: number
          tranid: string
          transaction_id: string
          vencimiento?: string | null
          vendedor_nombre?: string | null
          vendedor_ns?: string | null
        }
        Update: {
          cliente_id?: string
          fecha?: string
          padre_id?: string | null
          saldo?: number
          sincronizado_en?: string
          terminos?: string | null
          total?: number
          tranid?: string
          transaction_id?: string
          vencimiento?: string | null
          vendedor_nombre?: string | null
          vendedor_ns?: string | null
        }
        Relationships: []
      }
      mayorista_clientes: {
        Row: {
          activo: boolean
          actualizado_en: string
          es_padre: boolean
          netsuite_id: string
          nombre: string
          padre_id: string | null
          padre_nombre: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          actualizado_en?: string
          es_padre?: boolean
          netsuite_id: string
          nombre: string
          padre_id?: string | null
          padre_nombre?: string | null
        }
        Update: {
          activo?: boolean
          actualizado_en?: string
          es_padre?: boolean
          netsuite_id?: string
          nombre?: string
          padre_id?: string | null
          padre_nombre?: string | null
        }
        Relationships: []
      }
      mayorista_facturas: {
        Row: {
          anulada: boolean
          cliente_id: string | null
          descuento: number | null
          fecha: string
          iva: number | null
          nota_credito: string | null
          padre_id: string | null
          sincronizado_en: string
          subtotal: number | null
          total: number | null
          tranid: string
          transaction_id: string
          vendedor_nombre: string | null
          vendedor_ns: string | null
        }
        ComputedFields: never
        Insert: {
          anulada?: boolean
          cliente_id?: string | null
          descuento?: number | null
          fecha: string
          iva?: number | null
          nota_credito?: string | null
          padre_id?: string | null
          sincronizado_en?: string
          subtotal?: number | null
          total?: number | null
          tranid: string
          transaction_id: string
          vendedor_nombre?: string | null
          vendedor_ns?: string | null
        }
        Update: {
          anulada?: boolean
          cliente_id?: string | null
          descuento?: number | null
          fecha?: string
          iva?: number | null
          nota_credito?: string | null
          padre_id?: string | null
          sincronizado_en?: string
          subtotal?: number | null
          total?: number | null
          tranid?: string
          transaction_id?: string
          vendedor_nombre?: string | null
          vendedor_ns?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "mayorista_facturas_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "mayorista_clientes"
            referencedColumns: ["netsuite_id"]
          },
        ]
      }
      mayorista_lineas: {
        Row: {
          descuento_linea: number | null
          id: number
          item_id: string | null
          linea: number | null
          neto: number | null
          precio_unitario: number | null
          sku: string | null
          tranid: string
          unidades: number
        }
        ComputedFields: never
        Insert: {
          descuento_linea?: number | null
          id?: number
          item_id?: string | null
          linea?: number | null
          neto?: number | null
          precio_unitario?: number | null
          sku?: string | null
          tranid: string
          unidades: number
        }
        Update: {
          descuento_linea?: number | null
          id?: number
          item_id?: string | null
          linea?: number | null
          neto?: number | null
          precio_unitario?: number | null
          sku?: string | null
          tranid?: string
          unidades?: number
        }
        Relationships: [
          {
            foreignKeyName: "mayorista_lineas_tranid_fkey"
            columns: ["tranid"]
            isOneToOne: false
            referencedRelation: "mayorista_facturas"
            referencedColumns: ["tranid"]
          },
        ]
      }
      mayorista_metas: {
        Row: {
          actualizado_en: string | null
          anio: number
          mes: number
          monto: number
          vendedor_nombre: string | null
          vendedor_ns: string
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string | null
          anio: number
          mes: number
          monto: number
          vendedor_nombre?: string | null
          vendedor_ns: string
        }
        Update: {
          actualizado_en?: string | null
          anio?: number
          mes?: number
          monto?: number
          vendedor_nombre?: string | null
          vendedor_ns?: string
        }
        Relationships: []
      }
      mayorista_ordenes: {
        Row: {
          aprobado_en: string | null
          aprobado_por: string | null
          cantidad: number
          cantidad_facturada: number
          cliente_id: string | null
          cliente_nombre: string | null
          estado: string
          estado_nombre: string | null
          fecha: string
          item_id: string | null
          linea: number
          memo: string | null
          neto: number
          padre_id: string | null
          sincronizado_en: string | null
          sku: string | null
          so_id: string
          tranid: string
          vendedor_nombre: string | null
          vendedor_ns: string | null
        }
        ComputedFields: never
        Insert: {
          aprobado_en?: string | null
          aprobado_por?: string | null
          cantidad?: number
          cantidad_facturada?: number
          cliente_id?: string | null
          cliente_nombre?: string | null
          estado: string
          estado_nombre?: string | null
          fecha: string
          item_id?: string | null
          linea: number
          memo?: string | null
          neto?: number
          padre_id?: string | null
          sincronizado_en?: string | null
          sku?: string | null
          so_id: string
          tranid: string
          vendedor_nombre?: string | null
          vendedor_ns?: string | null
        }
        Update: {
          aprobado_en?: string | null
          aprobado_por?: string | null
          cantidad?: number
          cantidad_facturada?: number
          cliente_id?: string | null
          cliente_nombre?: string | null
          estado?: string
          estado_nombre?: string | null
          fecha?: string
          item_id?: string | null
          linea?: number
          memo?: string | null
          neto?: number
          padre_id?: string | null
          sincronizado_en?: string | null
          sku?: string | null
          so_id?: string
          tranid?: string
          vendedor_nombre?: string | null
          vendedor_ns?: string | null
        }
        Relationships: []
      }
      mayorista_recaudo: {
        Row: {
          cliente_id: string | null
          factura_id: string
          fecha: string
          monto: number
          padre_id: string | null
          pago_id: string
          pago_tranid: string | null
          sincronizado_en: string
          tipo: string | null
        }
        ComputedFields: never
        Insert: {
          cliente_id?: string | null
          factura_id: string
          fecha: string
          monto?: number
          padre_id?: string | null
          pago_id: string
          pago_tranid?: string | null
          sincronizado_en?: string
          tipo?: string | null
        }
        Update: {
          cliente_id?: string | null
          factura_id?: string
          fecha?: string
          monto?: number
          padre_id?: string | null
          pago_id?: string
          pago_tranid?: string | null
          sincronizado_en?: string
          tipo?: string | null
        }
        Relationships: []
      }
      monitoreo_inventario_hallazgos: {
        Row: {
          chequeo: string
          corrida_en: string
          detalle: Json | null
          id: number
          nombre: string | null
          severidad: string
          sku: string | null
        }
        ComputedFields: never
        Insert: {
          chequeo: string
          corrida_en?: string
          detalle?: Json | null
          id?: number
          nombre?: string | null
          severidad: string
          sku?: string | null
        }
        Update: {
          chequeo?: string
          corrida_en?: string
          detalle?: Json | null
          id?: number
          nombre?: string | null
          severidad?: string
          sku?: string | null
        }
        Relationships: []
      }
      municipios: {
        Row: {
          codigo_dane: string
          departamento: string
          departamento_norm: string | null
          municipio: string
          municipio_norm: string | null
          ns_ciudad_id: number | null
          ns_departamento_id: number | null
        }
        ComputedFields: never
        Insert: {
          codigo_dane: string
          departamento: string
          departamento_norm?: never
          municipio: string
          municipio_norm?: never
          ns_ciudad_id?: number | null
          ns_departamento_id?: number | null
        }
        Update: {
          codigo_dane?: string
          departamento?: string
          departamento_norm?: never
          municipio?: string
          municipio_norm?: never
          ns_ciudad_id?: number | null
          ns_departamento_id?: number | null
        }
        Relationships: []
      }
      netsuite_facturas: {
        Row: {
          base_gravable: number | null
          canal: string | null
          cliente_documento: string | null
          cliente_entity_id: string | null
          cliente_nit: string | null
          cliente_nombre: string | null
          creado_por: string | null
          created_at: string | null
          cufe: string | null
          discrepancia: number | null
          estado_factura: string | null
          fecha_factura: string | null
          fecha_vencimiento: string | null
          id: string
          iva_facturado: number | null
          location_id: string | null
          netsuite_transaction_id: string | null
          numero_factura: string | null
          numero_pos: string | null
          origen: string
          referencia: string | null
          shopify_order_id: string | null
          shopify_order_number: string | null
          tipo_discrepancia: string | null
          ubicacion_netsuite: string | null
          updated_at: string | null
          valor_facturado: number | null
          valor_shopify: number | null
          vendedor: string | null
        }
        ComputedFields: never
        Insert: {
          base_gravable?: number | null
          canal?: string | null
          cliente_documento?: string | null
          cliente_entity_id?: string | null
          cliente_nit?: string | null
          cliente_nombre?: string | null
          creado_por?: string | null
          created_at?: string | null
          cufe?: string | null
          discrepancia?: never
          estado_factura?: string | null
          fecha_factura?: string | null
          fecha_vencimiento?: string | null
          id?: string
          iva_facturado?: number | null
          location_id?: string | null
          netsuite_transaction_id?: string | null
          numero_factura?: string | null
          numero_pos?: string | null
          origen?: string
          referencia?: string | null
          shopify_order_id?: string | null
          shopify_order_number?: string | null
          tipo_discrepancia?: string | null
          ubicacion_netsuite?: string | null
          updated_at?: string | null
          valor_facturado?: number | null
          valor_shopify?: number | null
          vendedor?: string | null
        }
        Update: {
          base_gravable?: number | null
          canal?: string | null
          cliente_documento?: string | null
          cliente_entity_id?: string | null
          cliente_nit?: string | null
          cliente_nombre?: string | null
          creado_por?: string | null
          created_at?: string | null
          cufe?: string | null
          discrepancia?: never
          estado_factura?: string | null
          fecha_factura?: string | null
          fecha_vencimiento?: string | null
          id?: string
          iva_facturado?: number | null
          location_id?: string | null
          netsuite_transaction_id?: string | null
          numero_factura?: string | null
          numero_pos?: string | null
          origen?: string
          referencia?: string | null
          shopify_order_id?: string | null
          shopify_order_number?: string | null
          tipo_discrepancia?: string | null
          ubicacion_netsuite?: string | null
          updated_at?: string | null
          valor_facturado?: number | null
          valor_shopify?: number | null
          vendedor?: string | null
        }
        Relationships: []
      }
      netsuite_inventory_lines: {
        Row: {
          coleccion: string | null
          coleccion_sku: string | null
          color: string | null
          costo: number | null
          created_at: string
          genero: string | null
          id: string
          internal_location_id: string | null
          linea: string | null
          netsuite_location_name: string
          nombre: string | null
          quantity: number
          sku: string
          snapshot_id: string
          sub_tipo: string | null
          talla: string | null
        }
        ComputedFields: never
        Insert: {
          coleccion?: string | null
          coleccion_sku?: string | null
          color?: string | null
          costo?: number | null
          created_at?: string
          genero?: string | null
          id?: string
          internal_location_id?: string | null
          linea?: string | null
          netsuite_location_name: string
          nombre?: string | null
          quantity?: number
          sku: string
          snapshot_id: string
          sub_tipo?: string | null
          talla?: string | null
        }
        Update: {
          coleccion?: string | null
          coleccion_sku?: string | null
          color?: string | null
          costo?: number | null
          created_at?: string
          genero?: string | null
          id?: string
          internal_location_id?: string | null
          linea?: string | null
          netsuite_location_name?: string
          nombre?: string | null
          quantity?: number
          sku?: string
          snapshot_id?: string
          sub_tipo?: string | null
          talla?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "netsuite_inventory_lines_internal_location_id_fkey"
            columns: ["internal_location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "netsuite_inventory_lines_internal_location_id_fkey"
            columns: ["internal_location_id"]
            isOneToOne: false
            referencedRelation: "v_locations_allocation_config"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "netsuite_inventory_lines_internal_location_id_fkey"
            columns: ["internal_location_id"]
            isOneToOne: false
            referencedRelation: "v_ubicaciones_gestion"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "netsuite_inventory_lines_snapshot_id_fkey"
            columns: ["snapshot_id"]
            isOneToOne: false
            referencedRelation: "netsuite_inventory_snapshots"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "netsuite_inventory_lines_snapshot_id_fkey"
            columns: ["snapshot_id"]
            isOneToOne: false
            referencedRelation: "v_inv_ejec_base"
            referencedColumns: ["snapshot_id"]
          },
        ]
      }
      netsuite_inventory_snapshots: {
        Row: {
          created_at: string
          error_message: string | null
          file_name: string
          id: string
          is_active: boolean
          snapshot_date: string
          status: string
          total_locations: number | null
          total_skus: number | null
          total_units: number | null
          uploaded_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          file_name: string
          id?: string
          is_active?: boolean
          snapshot_date?: string
          status?: string
          total_locations?: number | null
          total_skus?: number | null
          total_units?: number | null
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Update: {
          created_at?: string
          error_message?: string | null
          file_name?: string
          id?: string
          is_active?: boolean
          snapshot_date?: string
          status?: string
          total_locations?: number | null
          total_skus?: number | null
          total_units?: number | null
          uploaded_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "netsuite_inventory_snapshots_uploaded_by_fkey"
            columns: ["uploaded_by"]
            isOneToOne: false
            referencedRelation: "v_usuarios_gestion"
            referencedColumns: ["user_id"]
          },
        ]
      }
      netsuite_items: {
        Row: {
          coleccion: string | null
          coleccion_sku: string | null
          coleccion_temporada: string | null
          color: string | null
          composicion: string | null
          costo: number | null
          costo_promedio: number | null
          creado_en_ns: string | null
          es_inactivo: boolean | null
          fecha_ingreso: string | null
          genero: string | null
          item_id: string
          item_type: string | null
          linea: string | null
          modificado_en_ns: string | null
          nombre: string | null
          nombre_mostrar: string | null
          parent_id: string | null
          proveedor: string | null
          referencia: string | null
          sincronizado_en: string
          sku: string | null
          sku_raw: string | null
          sub_tipo: string | null
          talla: string | null
          talla_mx: string | null
          tipo: string | null
          ultimo_precio_compra: number | null
          upc: string | null
        }
        ComputedFields: never
        Insert: {
          coleccion?: string | null
          coleccion_sku?: string | null
          coleccion_temporada?: string | null
          color?: string | null
          composicion?: string | null
          costo?: number | null
          costo_promedio?: number | null
          creado_en_ns?: string | null
          es_inactivo?: boolean | null
          fecha_ingreso?: string | null
          genero?: string | null
          item_id: string
          item_type?: string | null
          linea?: string | null
          modificado_en_ns?: string | null
          nombre?: string | null
          nombre_mostrar?: string | null
          parent_id?: string | null
          proveedor?: string | null
          referencia?: string | null
          sincronizado_en?: string
          sku?: string | null
          sku_raw?: string | null
          sub_tipo?: string | null
          talla?: string | null
          talla_mx?: string | null
          tipo?: string | null
          ultimo_precio_compra?: number | null
          upc?: string | null
        }
        Update: {
          coleccion?: string | null
          coleccion_sku?: string | null
          coleccion_temporada?: string | null
          color?: string | null
          composicion?: string | null
          costo?: number | null
          costo_promedio?: number | null
          creado_en_ns?: string | null
          es_inactivo?: boolean | null
          fecha_ingreso?: string | null
          genero?: string | null
          item_id?: string
          item_type?: string | null
          linea?: string | null
          modificado_en_ns?: string | null
          nombre?: string | null
          nombre_mostrar?: string | null
          parent_id?: string | null
          proveedor?: string | null
          referencia?: string | null
          sincronizado_en?: string
          sku?: string | null
          sku_raw?: string | null
          sub_tipo?: string | null
          talla?: string | null
          talla_mx?: string | null
          tipo?: string | null
          ultimo_precio_compra?: number | null
          upc?: string | null
        }
        Relationships: []
      }
      netsuite_location_mapping: {
        Row: {
          created_at: string
          id: string
          internal_location_id: string | null
          netsuite_location_id: number | null
          netsuite_location_name: string
          notas: string | null
          tipo: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          internal_location_id?: string | null
          netsuite_location_id?: number | null
          netsuite_location_name: string
          notas?: string | null
          tipo?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          internal_location_id?: string | null
          netsuite_location_id?: number | null
          netsuite_location_name?: string
          notas?: string | null
          tipo?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "netsuite_location_mapping_internal_location_id_fkey"
            columns: ["internal_location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "netsuite_location_mapping_internal_location_id_fkey"
            columns: ["internal_location_id"]
            isOneToOne: false
            referencedRelation: "v_locations_allocation_config"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "netsuite_location_mapping_internal_location_id_fkey"
            columns: ["internal_location_id"]
            isOneToOne: false
            referencedRelation: "v_ubicaciones_gestion"
            referencedColumns: ["location_id"]
          },
        ]
      }
      netsuite_notas_credito: {
        Row: {
          actualizado_en: string
          cufe: string | null
          factura_tranid: string | null
          fecha: string
          fecha_factura: string | null
          location_id: string | null
          monto_con_iva: number | null
          monto_sin_iva: number | null
          netsuite_transaction_id: string | null
          numero_pos: string | null
          tranid: string
          ubicacion_netsuite: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          cufe?: string | null
          factura_tranid?: string | null
          fecha: string
          fecha_factura?: string | null
          location_id?: string | null
          monto_con_iva?: number | null
          monto_sin_iva?: number | null
          netsuite_transaction_id?: string | null
          numero_pos?: string | null
          tranid: string
          ubicacion_netsuite?: string | null
        }
        Update: {
          actualizado_en?: string
          cufe?: string | null
          factura_tranid?: string | null
          fecha?: string
          fecha_factura?: string | null
          location_id?: string | null
          monto_con_iva?: number | null
          monto_sin_iva?: number | null
          netsuite_transaction_id?: string | null
          numero_pos?: string | null
          tranid?: string
          ubicacion_netsuite?: string | null
        }
        Relationships: []
      }
      netsuite_ordenes_venta: {
        Row: {
          actualizado_en: string
          estado: string | null
          estado_nombre: string | null
          factura_tranid: string | null
          fecha: string
          fecha_factura: string | null
          location_id: string | null
          monto_con_iva: number | null
          monto_sin_iva: number | null
          netsuite_transaction_id: string | null
          shopify_order_number: string | null
          tranid: string
          ubicacion_netsuite: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          estado?: string | null
          estado_nombre?: string | null
          factura_tranid?: string | null
          fecha: string
          fecha_factura?: string | null
          location_id?: string | null
          monto_con_iva?: number | null
          monto_sin_iva?: number | null
          netsuite_transaction_id?: string | null
          shopify_order_number?: string | null
          tranid: string
          ubicacion_netsuite?: string | null
        }
        Update: {
          actualizado_en?: string
          estado?: string | null
          estado_nombre?: string | null
          factura_tranid?: string | null
          fecha?: string
          fecha_factura?: string | null
          location_id?: string | null
          monto_con_iva?: number | null
          monto_sin_iva?: number | null
          netsuite_transaction_id?: string | null
          shopify_order_number?: string | null
          tranid?: string
          ubicacion_netsuite?: string | null
        }
        Relationships: []
      }
      netsuite_promociones: {
        Row: {
          actualizado_en: string
          auto: boolean | null
          desde: string | null
          hasta: string | null
          id: number
          inactiva: boolean | null
          nombre: string | null
          tiendas: string[] | null
          tipo: string | null
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          auto?: boolean | null
          desde?: string | null
          hasta?: string | null
          id: number
          inactiva?: boolean | null
          nombre?: string | null
          tiendas?: string[] | null
          tipo?: string | null
          valor?: number | null
        }
        Update: {
          actualizado_en?: string
          auto?: boolean | null
          desde?: string | null
          hasta?: string | null
          id?: number
          inactiva?: boolean | null
          nombre?: string | null
          tiendas?: string[] | null
          tipo?: string | null
          valor?: number | null
        }
        Relationships: []
      }
      netsuite_sku_mapping: {
        Row: {
          created_at: string
          id: string
          last_synced_at: string
          netsuite_internal_id: number
          sku: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          last_synced_at?: string
          netsuite_internal_id: number
          sku: string
        }
        Update: {
          created_at?: string
          id?: string
          last_synced_at?: string
          netsuite_internal_id?: number
          sku?: string
        }
        Relationships: []
      }
      netsuite_so_creadas: {
        Row: {
          cliente_nombre: string | null
          cliente_ns_id: string | null
          cliente_tipo: string
          creado_en: string
          creado_por: string | null
          creado_por_email: string | null
          id: number
          monto_sin_iva: number | null
          netsuite_id: string | null
          pedido: string
          rol: string | null
          total: number | null
          tranid: string | null
          unidades: number | null
        }
        ComputedFields: never
        Insert: {
          cliente_nombre?: string | null
          cliente_ns_id?: string | null
          cliente_tipo: string
          creado_en?: string
          creado_por?: string | null
          creado_por_email?: string | null
          id?: number
          monto_sin_iva?: number | null
          netsuite_id?: string | null
          pedido: string
          rol?: string | null
          total?: number | null
          tranid?: string | null
          unidades?: number | null
        }
        Update: {
          cliente_nombre?: string | null
          cliente_ns_id?: string | null
          cliente_tipo?: string
          creado_en?: string
          creado_por?: string | null
          creado_por_email?: string | null
          id?: number
          monto_sin_iva?: number | null
          netsuite_id?: string | null
          pedido?: string
          rol?: string | null
          total?: number | null
          tranid?: string | null
          unidades?: number | null
        }
        Relationships: []
      }
      netsuite_traslados: {
        Row: {
          destino_location_id: string | null
          destino_ns: number | null
          origen_location_id: string | null
          origen_ns: number | null
          shipdate: string | null
          sincronizado_en: string
          status: string | null
          trandate: string | null
          tranid: string | null
          transaction_id: string
        }
        ComputedFields: never
        Insert: {
          destino_location_id?: string | null
          destino_ns?: number | null
          origen_location_id?: string | null
          origen_ns?: number | null
          shipdate?: string | null
          sincronizado_en?: string
          status?: string | null
          trandate?: string | null
          tranid?: string | null
          transaction_id: string
        }
        Update: {
          destino_location_id?: string | null
          destino_ns?: number | null
          origen_location_id?: string | null
          origen_ns?: number | null
          shipdate?: string | null
          sincronizado_en?: string
          status?: string | null
          trandate?: string | null
          tranid?: string | null
          transaction_id?: string
        }
        Relationships: []
      }
      netsuite_traslados_lineas: {
        Row: {
          id: number
          item_id: string
          sku: string | null
          transaction_id: string
          unidades: number
        }
        ComputedFields: never
        Insert: {
          id?: number
          item_id: string
          sku?: string | null
          transaction_id: string
          unidades: number
        }
        Update: {
          id?: number
          item_id?: string
          sku?: string | null
          transaction_id?: string
          unidades?: number
        }
        Relationships: [
          {
            foreignKeyName: "netsuite_traslados_lineas_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "netsuite_traslados"
            referencedColumns: ["transaction_id"]
          },
        ]
      }
      ns_empleados_nombres: {
        Row: {
          actualizado_en: string | null
          inactivo: boolean | null
          netsuite_employee_id: string
          nombre: string
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string | null
          inactivo?: boolean | null
          netsuite_employee_id: string
          nombre: string
        }
        Update: {
          actualizado_en?: string | null
          inactivo?: boolean | null
          netsuite_employee_id?: string
          nombre?: string
        }
        Relationships: []
      }
      order_items: {
        Row: {
          category: string | null
          compare_at_price: number | null
          id: string
          is_markdown: boolean | null
          location_id: string | null
          manual_discount_amount: number | null
          price: number
          quantity: number
          refund_amount: number | null
          shopify_order_id: string | null
          sku: string | null
          variant_id: string | null
          variant_id_inferido: boolean
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          compare_at_price?: number | null
          id?: string
          is_markdown?: boolean | null
          location_id?: string | null
          manual_discount_amount?: number | null
          price: number
          quantity: number
          refund_amount?: number | null
          shopify_order_id?: string | null
          sku?: string | null
          variant_id?: string | null
          variant_id_inferido?: boolean
        }
        Update: {
          category?: string | null
          compare_at_price?: number | null
          id?: string
          is_markdown?: boolean | null
          location_id?: string | null
          manual_discount_amount?: number | null
          price?: number
          quantity?: number
          refund_amount?: number | null
          shopify_order_id?: string | null
          sku?: string | null
          variant_id?: string | null
          variant_id_inferido?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "order_items_shopify_order_id_fkey"
            columns: ["shopify_order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["shopify_order_id"]
          },
          {
            foreignKeyName: "order_items_shopify_order_id_fkey"
            columns: ["shopify_order_id"]
            isOneToOne: false
            referencedRelation: "v_pedidos_online_sin_so"
            referencedColumns: ["shopify_order_id"]
          },
          {
            foreignKeyName: "order_items_shopify_order_id_fkey"
            columns: ["shopify_order_id"]
            isOneToOne: false
            referencedRelation: "v_pedidos_sin_so"
            referencedColumns: ["shopify_order_id"]
          },
        ]
      }
      orders: {
        Row: {
          checkout_id: string | null
          checkout_token: string | null
          cliente_id: string | null
          created_at: string
          financial_status: string | null
          fulfillment_status: string | null
          is_facturado: boolean | null
          location_id: string | null
          netsuite_seller_id: string | null
          order_number: string
          origen: string
          payment_authorization: string | null
          payment_gateway: string | null
          payment_token: string | null
          shopify_order_id: string
          source_name: string | null
          total_discount: number | null
          total_price: number
          transaction_status: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          checkout_id?: string | null
          checkout_token?: string | null
          cliente_id?: string | null
          created_at: string
          financial_status?: string | null
          fulfillment_status?: string | null
          is_facturado?: boolean | null
          location_id?: string | null
          netsuite_seller_id?: string | null
          order_number: string
          origen?: string
          payment_authorization?: string | null
          payment_gateway?: string | null
          payment_token?: string | null
          shopify_order_id: string
          source_name?: string | null
          total_discount?: number | null
          total_price: number
          transaction_status?: string | null
          user_id?: string | null
        }
        Update: {
          checkout_id?: string | null
          checkout_token?: string | null
          cliente_id?: string | null
          created_at?: string
          financial_status?: string | null
          fulfillment_status?: string | null
          is_facturado?: boolean | null
          location_id?: string | null
          netsuite_seller_id?: string | null
          order_number?: string
          origen?: string
          payment_authorization?: string | null
          payment_gateway?: string | null
          payment_token?: string | null
          shopify_order_id?: string
          source_name?: string | null
          total_discount?: number | null
          total_price?: number
          transaction_status?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_order_location"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "fk_order_location"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "v_locations_allocation_config"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "fk_order_location"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "v_ubicaciones_gestion"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "orders_cliente_id_fkey"
            columns: ["cliente_id"]
            isOneToOne: false
            referencedRelation: "clientes"
            referencedColumns: ["id"]
          },
        ]
      }
      orders_borradas_respaldo: {
        Row: {
          borrado_at: string
          created_at_original: string | null
          financial_status: string | null
          id: number
          location_id: string | null
          motivo: string | null
          order_number: string | null
          origen: string | null
          shopify_order_id: string | null
          total_price: number | null
        }
        ComputedFields: never
        Insert: {
          borrado_at?: string
          created_at_original?: string | null
          financial_status?: string | null
          id?: number
          location_id?: string | null
          motivo?: string | null
          order_number?: string | null
          origen?: string | null
          shopify_order_id?: string | null
          total_price?: number | null
        }
        Update: {
          borrado_at?: string
          created_at_original?: string | null
          financial_status?: string | null
          id?: number
          location_id?: string | null
          motivo?: string | null
          order_number?: string | null
          origen?: string | null
          shopify_order_id?: string | null
          total_price?: number | null
        }
        Relationships: []
      }
      parametros_comerciales: {
        Row: {
          clave: string
          descripcion: string
          unidad: string | null
          updated_at: string
          valor: number
        }
        ComputedFields: never
        Insert: {
          clave: string
          descripcion: string
          unidad?: string | null
          updated_at?: string
          valor: number
        }
        Update: {
          clave?: string
          descripcion?: string
          unidad?: string | null
          updated_at?: string
          valor?: number
        }
        Relationships: []
      }
      pedido_agotado_linea: {
        Row: {
          cantidad_faltante: number
          detalle_motivo: string | null
          disponibilidad: Json | null
          estado: string
          etiquetado_en: string | null
          item_id: number | null
          motivo: string
          nombre: string | null
          origen_nombre: string | null
          origen_ns: number | null
          pedido: string
          primera_deteccion: string
          resuelto_en: string | null
          shopify_order_id: string
          sku: string
          so_tranid: string | null
          traslado_ext: string | null
          traslado_tranid: string | null
          ultima_deteccion: string
        }
        ComputedFields: never
        Insert: {
          cantidad_faltante: number
          detalle_motivo?: string | null
          disponibilidad?: Json | null
          estado?: string
          etiquetado_en?: string | null
          item_id?: number | null
          motivo?: string
          nombre?: string | null
          origen_nombre?: string | null
          origen_ns?: number | null
          pedido: string
          primera_deteccion?: string
          resuelto_en?: string | null
          shopify_order_id: string
          sku: string
          so_tranid?: string | null
          traslado_ext?: string | null
          traslado_tranid?: string | null
          ultima_deteccion?: string
        }
        Update: {
          cantidad_faltante?: number
          detalle_motivo?: string | null
          disponibilidad?: Json | null
          estado?: string
          etiquetado_en?: string | null
          item_id?: number | null
          motivo?: string
          nombre?: string | null
          origen_nombre?: string | null
          origen_ns?: number | null
          pedido?: string
          primera_deteccion?: string
          resuelto_en?: string | null
          shopify_order_id?: string
          sku?: string
          so_tranid?: string | null
          traslado_ext?: string | null
          traslado_tranid?: string | null
          ultima_deteccion?: string
        }
        Relationships: []
      }
      pedido_factura_electronica: {
        Row: {
          actualizado_en: string | null
          alerta: string | null
          capturado_en: string
          ciudad: string | null
          cliente_ns_id: string | null
          conciliado_en: string | null
          departamento: string | null
          direccion: string | null
          doc_casi_igual: boolean | null
          doc_factura: string | null
          doc_fuente: string | null
          documento: string | null
          documento_direccion: string | null
          email: string | null
          estado: string
          factura_cliente: string | null
          factura_tranid: string | null
          origen: string
          pedido: string | null
          razon_social: string | null
          registrado: boolean
          shopify_customer_id: string | null
          shopify_order_id: string
          telefono: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string | null
          alerta?: string | null
          capturado_en?: string
          ciudad?: string | null
          cliente_ns_id?: string | null
          conciliado_en?: string | null
          departamento?: string | null
          direccion?: string | null
          doc_casi_igual?: never
          doc_factura?: never
          doc_fuente?: never
          documento?: string | null
          documento_direccion?: string | null
          email?: string | null
          estado?: string
          factura_cliente?: string | null
          factura_tranid?: string | null
          origen?: string
          pedido?: string | null
          razon_social?: string | null
          registrado?: boolean
          shopify_customer_id?: string | null
          shopify_order_id: string
          telefono?: string | null
        }
        Update: {
          actualizado_en?: string | null
          alerta?: string | null
          capturado_en?: string
          ciudad?: string | null
          cliente_ns_id?: string | null
          conciliado_en?: string | null
          departamento?: string | null
          direccion?: string | null
          doc_casi_igual?: never
          doc_factura?: never
          doc_fuente?: never
          documento?: string | null
          documento_direccion?: string | null
          email?: string | null
          estado?: string
          factura_cliente?: string | null
          factura_tranid?: string | null
          origen?: string
          pedido?: string | null
          razon_social?: string | null
          registrado?: boolean
          shopify_customer_id?: string | null
          shopify_order_id?: string
          telefono?: string | null
        }
        Relationships: []
      }
      permission_catalog: {
        Row: {
          action_key: string
          action_name: string
          action_order: number
          description: string | null
          id: string
          module_group: string | null
          module_key: string
          module_name: string
          module_order: number
        }
        ComputedFields: never
        Insert: {
          action_key: string
          action_name: string
          action_order?: number
          description?: string | null
          id?: string
          module_group?: string | null
          module_key: string
          module_name: string
          module_order?: number
        }
        Update: {
          action_key?: string
          action_name?: string
          action_order?: number
          description?: string | null
          id?: string
          module_group?: string | null
          module_key?: string
          module_name?: string
          module_order?: number
        }
        Relationships: []
      }
      philip_uso: {
        Row: {
          consultas: Json | null
          costo_usd: number | null
          creado_en: string
          email: string | null
          error: string | null
          id: number
          pregunta: string | null
          respuesta: string | null
          tokens_entrada: number | null
          tokens_salida: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          consultas?: Json | null
          costo_usd?: number | null
          creado_en?: string
          email?: string | null
          error?: string | null
          id?: number
          pregunta?: string | null
          respuesta?: string | null
          tokens_entrada?: number | null
          tokens_salida?: number | null
          user_id?: string | null
        }
        Update: {
          consultas?: Json | null
          costo_usd?: number | null
          creado_en?: string
          email?: string | null
          error?: string | null
          id?: number
          pregunta?: string | null
          respuesta?: string | null
          tokens_entrada?: number | null
          tokens_salida?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      precio_lote: {
        Row: {
          aprobado_en: string | null
          creado_en: string
          creado_por: string | null
          estado: string
          id: number
          lote_revertido_id: number | null
          netsuite_completo_en: string | null
          nombre: string
          notas: string | null
          shopify_fin_en: string | null
          shopify_inicio_en: string | null
        }
        ComputedFields: never
        Insert: {
          aprobado_en?: string | null
          creado_en?: string
          creado_por?: string | null
          estado?: string
          id?: number
          lote_revertido_id?: number | null
          netsuite_completo_en?: string | null
          nombre: string
          notas?: string | null
          shopify_fin_en?: string | null
          shopify_inicio_en?: string | null
        }
        Update: {
          aprobado_en?: string | null
          creado_en?: string
          creado_por?: string | null
          estado?: string
          id?: number
          lote_revertido_id?: number | null
          netsuite_completo_en?: string | null
          nombre?: string
          notas?: string | null
          shopify_fin_en?: string | null
          shopify_inicio_en?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "precio_lote_lote_revertido_id_fkey"
            columns: ["lote_revertido_id"]
            isOneToOne: false
            referencedRelation: "precio_lote"
            referencedColumns: ["id"]
          },
        ]
      }
      precio_lote_item: {
        Row: {
          compare_antes: number | null
          compare_nuevo: number | null
          costo: number | null
          error: string | null
          etiqueta_antes: string | null
          etiqueta_nueva: string | null
          lote_id: number
          margen_nuevo: number | null
          ns_ok: boolean
          ns_precio: number | null
          ns_verificado_en: string | null
          precio_antes: number
          precio_lista: number
          precio_nuevo: number
          product_id: string
          shopify_aplicado_en: string | null
          shopify_ok: boolean
          sku: string
          titulo: string | null
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          compare_antes?: number | null
          compare_nuevo?: number | null
          costo?: number | null
          error?: string | null
          etiqueta_antes?: string | null
          etiqueta_nueva?: string | null
          lote_id: number
          margen_nuevo?: number | null
          ns_ok?: boolean
          ns_precio?: number | null
          ns_verificado_en?: string | null
          precio_antes: number
          precio_lista: number
          precio_nuevo: number
          product_id: string
          shopify_aplicado_en?: string | null
          shopify_ok?: boolean
          sku: string
          titulo?: string | null
          variant_id: string
        }
        Update: {
          compare_antes?: number | null
          compare_nuevo?: number | null
          costo?: number | null
          error?: string | null
          etiqueta_antes?: string | null
          etiqueta_nueva?: string | null
          lote_id?: number
          margen_nuevo?: number | null
          ns_ok?: boolean
          ns_precio?: number | null
          ns_verificado_en?: string | null
          precio_antes?: number
          precio_lista?: number
          precio_nuevo?: number
          product_id?: string
          shopify_aplicado_en?: string | null
          shopify_ok?: boolean
          sku?: string
          titulo?: string | null
          variant_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "precio_lote_item_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "precio_lote"
            referencedColumns: ["id"]
          },
        ]
      }
      presupuesto_diario: {
        Row: {
          cargado_en: string | null
          cargado_por: string | null
          clave: string
          fecha: string
          fuente: string | null
          monto: number
        }
        ComputedFields: never
        Insert: {
          cargado_en?: string | null
          cargado_por?: string | null
          clave: string
          fecha: string
          fuente?: string | null
          monto: number
        }
        Update: {
          cargado_en?: string | null
          cargado_por?: string | null
          clave?: string
          fecha?: string
          fuente?: string | null
          monto?: number
        }
        Relationships: []
      }
      presupuestos_config: {
        Row: {
          anio: number
          created_at: string | null
          id: string
          location_id: string | null
          mes: number
          monto: number
          nombre_identificador: string
          tipo: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          anio: number
          created_at?: string | null
          id?: string
          location_id?: string | null
          mes: number
          monto?: number
          nombre_identificador: string
          tipo: string
          updated_at?: string | null
        }
        Update: {
          anio?: number
          created_at?: string | null
          id?: string
          location_id?: string | null
          mes?: number
          monto?: number
          nombre_identificador?: string
          tipo?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "presupuestos_config_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "presupuestos_config_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "v_locations_allocation_config"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "presupuestos_config_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "v_ubicaciones_gestion"
            referencedColumns: ["location_id"]
          },
        ]
      }
      presupuestos_historial: {
        Row: {
          accion: string
          anio: number | null
          cambiado_en: string
          cambiado_por: string | null
          cambiado_por_email: string | null
          id: number
          location_id: string | null
          mes: number | null
          monto_anterior: number | null
          monto_nuevo: number | null
          motivo: string | null
          nombre_identificador: string | null
          presupuesto_id: string | null
          tipo: string | null
        }
        ComputedFields: never
        Insert: {
          accion: string
          anio?: number | null
          cambiado_en?: string
          cambiado_por?: string | null
          cambiado_por_email?: string | null
          id?: number
          location_id?: string | null
          mes?: number | null
          monto_anterior?: number | null
          monto_nuevo?: number | null
          motivo?: string | null
          nombre_identificador?: string | null
          presupuesto_id?: string | null
          tipo?: string | null
        }
        Update: {
          accion?: string
          anio?: number | null
          cambiado_en?: string
          cambiado_por?: string | null
          cambiado_por_email?: string | null
          id?: number
          location_id?: string | null
          mes?: number | null
          monto_anterior?: number | null
          monto_nuevo?: number | null
          motivo?: string | null
          nombre_identificador?: string | null
          presupuesto_id?: string | null
          tipo?: string | null
        }
        Relationships: []
      }
      proceso_ejecucion_log: {
        Row: {
          detalle: Json | null
          duracion_ms: number | null
          proceso: string
          ultima_ejecucion: string
        }
        ComputedFields: never
        Insert: {
          detalle?: Json | null
          duracion_ms?: number | null
          proceso: string
          ultima_ejecucion?: string
        }
        Update: {
          detalle?: Json | null
          duracion_ms?: number | null
          proceso?: string
          ultima_ejecucion?: string
        }
        Relationships: []
      }
      product_catalog: {
        Row: {
          categoria_padre: string | null
          category: string | null
          coleccion_ns: string | null
          collection_season: string | null
          collection_season_shopify: string | null
          color: string | null
          compare_at_price: number | null
          fecha_cargue_inventario: string | null
          fecha_creacion: string | null
          fecha_publicacion: string | null
          genero_norm: string | null
          image_url: string | null
          price: number | null
          product_id: string | null
          sku: string
          target_gender: string | null
          title: string | null
          updated_at: string | null
          variant_id: string | null
          variant_name: string | null
        }
        ComputedFields: never
        Insert: {
          categoria_padre?: string | null
          category?: string | null
          coleccion_ns?: string | null
          collection_season?: string | null
          collection_season_shopify?: string | null
          color?: string | null
          compare_at_price?: number | null
          fecha_cargue_inventario?: string | null
          fecha_creacion?: string | null
          fecha_publicacion?: string | null
          genero_norm?: string | null
          image_url?: string | null
          price?: number | null
          product_id?: string | null
          sku: string
          target_gender?: string | null
          title?: string | null
          updated_at?: string | null
          variant_id?: string | null
          variant_name?: string | null
        }
        Update: {
          categoria_padre?: string | null
          category?: string | null
          coleccion_ns?: string | null
          collection_season?: string | null
          collection_season_shopify?: string | null
          color?: string | null
          compare_at_price?: number | null
          fecha_cargue_inventario?: string | null
          fecha_creacion?: string | null
          fecha_publicacion?: string | null
          genero_norm?: string | null
          image_url?: string | null
          price?: number | null
          product_id?: string | null
          sku?: string
          target_gender?: string | null
          title?: string | null
          updated_at?: string | null
          variant_id?: string | null
          variant_name?: string | null
        }
        Relationships: []
      }
      product_catalog_backup_20260723: {
        Row: {
          category: string | null
          collection_season: string | null
          color: string | null
          compare_at_price: number | null
          fecha_cargue_inventario: string | null
          fecha_creacion: string | null
          fecha_publicacion: string | null
          image_url: string | null
          price: number | null
          product_id: string | null
          sku: string | null
          target_gender: string | null
          title: string | null
          updated_at: string | null
          variant_id: string | null
          variant_name: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          collection_season?: string | null
          color?: string | null
          compare_at_price?: number | null
          fecha_cargue_inventario?: string | null
          fecha_creacion?: string | null
          fecha_publicacion?: string | null
          image_url?: string | null
          price?: number | null
          product_id?: string | null
          sku?: string | null
          target_gender?: string | null
          title?: string | null
          updated_at?: string | null
          variant_id?: string | null
          variant_name?: string | null
        }
        Update: {
          category?: string | null
          collection_season?: string | null
          color?: string | null
          compare_at_price?: number | null
          fecha_cargue_inventario?: string | null
          fecha_creacion?: string | null
          fecha_publicacion?: string | null
          image_url?: string | null
          price?: number | null
          product_id?: string | null
          sku?: string | null
          target_gender?: string | null
          title?: string | null
          updated_at?: string | null
          variant_id?: string | null
          variant_name?: string | null
        }
        Relationships: []
      }
      product_images: {
        Row: {
          alt_text: string | null
          analysis_eligible: boolean
          created_at: string
          height: number | null
          id: string
          image_role: string | null
          image_url: string
          is_featured: boolean
          is_variant_image: boolean
          media_status: string | null
          media_type: string | null
          position: number | null
          product_id: string
          shopify_image_id: string | null
          shopify_media_id: string | null
          source_updated_at: string | null
          synced_at: string
          updated_at: string
          variant_id: string | null
          width: number | null
        }
        ComputedFields: never
        Insert: {
          alt_text?: string | null
          analysis_eligible?: boolean
          created_at?: string
          height?: number | null
          id?: string
          image_role?: string | null
          image_url: string
          is_featured?: boolean
          is_variant_image?: boolean
          media_status?: string | null
          media_type?: string | null
          position?: number | null
          product_id: string
          shopify_image_id?: string | null
          shopify_media_id?: string | null
          source_updated_at?: string | null
          synced_at?: string
          updated_at?: string
          variant_id?: string | null
          width?: number | null
        }
        Update: {
          alt_text?: string | null
          analysis_eligible?: boolean
          created_at?: string
          height?: number | null
          id?: string
          image_role?: string | null
          image_url?: string
          is_featured?: boolean
          is_variant_image?: boolean
          media_status?: string | null
          media_type?: string | null
          position?: number | null
          product_id?: string
          shopify_image_id?: string | null
          shopify_media_id?: string | null
          source_updated_at?: string | null
          synced_at?: string
          updated_at?: string
          variant_id?: string | null
          width?: number | null
        }
        Relationships: []
      }
      producto_gramaje: {
        Row: {
          actualizado_en: string
          base_textil: string | null
          coleccion: string | null
          fuente: string | null
          gramaje: number | null
          referencia: string
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          base_textil?: string | null
          coleccion?: string | null
          fuente?: string | null
          gramaje?: number | null
          referencia: string
        }
        Update: {
          actualizado_en?: string
          base_textil?: string | null
          coleccion?: string | null
          fuente?: string | null
          gramaje?: number | null
          referencia?: string
        }
        Relationships: []
      }
      proyecciones_snapshot: {
        Row: {
          anio: number
          cierre_conservador: number | null
          cierre_optimista: number | null
          cierre_probable: number | null
          created_at: string
          dias_mes: number | null
          dias_transcurridos: number | null
          fecha_snapshot: string
          id: number
          mes: number
          nombre: string
          pct_cumplimiento_fecha: number | null
          pct_cumplimiento_general: number | null
          presupuesto_mes: number | null
          tipo: string | null
          venta_actual: number | null
          zona: string | null
        }
        ComputedFields: never
        Insert: {
          anio: number
          cierre_conservador?: number | null
          cierre_optimista?: number | null
          cierre_probable?: number | null
          created_at?: string
          dias_mes?: number | null
          dias_transcurridos?: number | null
          fecha_snapshot: string
          id?: never
          mes: number
          nombre: string
          pct_cumplimiento_fecha?: number | null
          pct_cumplimiento_general?: number | null
          presupuesto_mes?: number | null
          tipo?: string | null
          venta_actual?: number | null
          zona?: string | null
        }
        Update: {
          anio?: number
          cierre_conservador?: number | null
          cierre_optimista?: number | null
          cierre_probable?: number | null
          created_at?: string
          dias_mes?: number | null
          dias_transcurridos?: number | null
          fecha_snapshot?: string
          id?: never
          mes?: number
          nombre?: string
          pct_cumplimiento_fecha?: number | null
          pct_cumplimiento_general?: number | null
          presupuesto_mes?: number | null
          tipo?: string | null
          venta_actual?: number | null
          zona?: string | null
        }
        Relationships: []
      }
      reserva_showroom: {
        Row: {
          actualizado_en: string
          cantidad: number
          cantidad_despachada: number
          creado_en: string
          creado_por: string | null
          creado_por_email: string | null
          empleado_departamento: string | null
          empleado_nombre: string | null
          empleado_ns_id: number | null
          estado: string
          id: number
          inventory_item_id: string | null
          item_id_ns: number | null
          liberado_en: string | null
          liberado_por_email: string | null
          lote_id: number | null
          nota: string | null
          producto: string | null
          sku: string
          talla: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          cantidad: number
          cantidad_despachada?: number
          creado_en?: string
          creado_por?: string | null
          creado_por_email?: string | null
          empleado_departamento?: string | null
          empleado_nombre?: string | null
          empleado_ns_id?: number | null
          estado?: string
          id?: number
          inventory_item_id?: string | null
          item_id_ns?: number | null
          liberado_en?: string | null
          liberado_por_email?: string | null
          lote_id?: number | null
          nota?: string | null
          producto?: string | null
          sku: string
          talla?: string | null
          variant_id?: string | null
        }
        Update: {
          actualizado_en?: string
          cantidad?: number
          cantidad_despachada?: number
          creado_en?: string
          creado_por?: string | null
          creado_por_email?: string | null
          empleado_departamento?: string | null
          empleado_nombre?: string | null
          empleado_ns_id?: number | null
          estado?: string
          id?: number
          inventory_item_id?: string | null
          item_id_ns?: number | null
          liberado_en?: string | null
          liberado_por_email?: string | null
          lote_id?: number | null
          nota?: string | null
          producto?: string | null
          sku?: string
          talla?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reserva_showroom_lote_id_fkey"
            columns: ["lote_id"]
            isOneToOne: false
            referencedRelation: "reserva_showroom_lote"
            referencedColumns: ["id"]
          },
        ]
      }
      reserva_showroom_log: {
        Row: {
          accion: string
          cantidad: number | null
          creado_en: string
          detalle: Json | null
          error: string | null
          id: number
          lote_id: number | null
          ok: boolean
          reserva_id: number | null
          sku: string | null
          usuario_email: string | null
        }
        ComputedFields: never
        Insert: {
          accion: string
          cantidad?: number | null
          creado_en?: string
          detalle?: Json | null
          error?: string | null
          id?: number
          lote_id?: number | null
          ok?: boolean
          reserva_id?: number | null
          sku?: string | null
          usuario_email?: string | null
        }
        Update: {
          accion?: string
          cantidad?: number | null
          creado_en?: string
          detalle?: Json | null
          error?: string | null
          id?: number
          lote_id?: number | null
          ok?: boolean
          reserva_id?: number | null
          sku?: string | null
          usuario_email?: string | null
        }
        Relationships: []
      }
      reserva_showroom_lote: {
        Row: {
          actualizado_en: string
          consecutivo: number
          empleado: string
          estado: string
          external_id: string
          generado_en: string
          generado_por: string | null
          generado_por_email: string | null
          id: number
          to_id: number | null
          tranid: string | null
          unidades: number
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          consecutivo: number
          empleado?: string
          estado?: string
          external_id: string
          generado_en?: string
          generado_por?: string | null
          generado_por_email?: string | null
          id?: number
          to_id?: number | null
          tranid?: string | null
          unidades?: number
        }
        Update: {
          actualizado_en?: string
          consecutivo?: number
          empleado?: string
          estado?: string
          external_id?: string
          generado_en?: string
          generado_por?: string | null
          generado_por_email?: string | null
          id?: number
          to_id?: number | null
          tranid?: string | null
          unidades?: number
        }
        Relationships: []
      }
      reverso_entrega_items: {
        Row: {
          cantidad: number
          comentario: string | null
          entrega_id: number
          estado_calidad: string | null
          id: number
          nc_numero: string | null
          nombre: string | null
          producto_id: string
          recibido: boolean | null
          revisado_en: string | null
          sku: string | null
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          cantidad?: number
          comentario?: string | null
          entrega_id: number
          estado_calidad?: string | null
          id?: never
          nc_numero?: string | null
          nombre?: string | null
          producto_id: string
          recibido?: boolean | null
          revisado_en?: string | null
          sku?: string | null
          ticket_id: string
        }
        Update: {
          cantidad?: number
          comentario?: string | null
          entrega_id?: number
          estado_calidad?: string | null
          id?: never
          nc_numero?: string | null
          nombre?: string | null
          producto_id?: string
          recibido?: boolean | null
          revisado_en?: string | null
          sku?: string | null
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reverso_entrega_items_entrega_id_fkey"
            columns: ["entrega_id"]
            isOneToOne: false
            referencedRelation: "reverso_entregas"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reverso_entrega_items_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: true
            referencedRelation: "reverso_ticket_productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reverso_entrega_items_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "reverso_tickets"
            referencedColumns: ["ticket_id"]
          },
        ]
      }
      reverso_entregas: {
        Row: {
          bodega_nombre: string
          bodega_ns_id: string
          consecutivo: number
          creado_en: string
          creado_por: string | null
          creado_por_email: string | null
          estado: string
          id: number
          notas: string | null
          recibido_en: string | null
          recibido_por: string | null
          recibido_por_email: string | null
        }
        ComputedFields: never
        Insert: {
          bodega_nombre: string
          bodega_ns_id: string
          consecutivo?: number
          creado_en?: string
          creado_por?: string | null
          creado_por_email?: string | null
          estado?: string
          id?: never
          notas?: string | null
          recibido_en?: string | null
          recibido_por?: string | null
          recibido_por_email?: string | null
        }
        Update: {
          bodega_nombre?: string
          bodega_ns_id?: string
          consecutivo?: number
          creado_en?: string
          creado_por?: string | null
          creado_por_email?: string | null
          estado?: string
          id?: never
          notas?: string | null
          recibido_en?: string | null
          recibido_por?: string | null
          recibido_por_email?: string | null
        }
        Relationships: []
      }
      reverso_gestiones: {
        Row: {
          creado_en: string
          creado_por: string | null
          creado_por_email: string | null
          descuento: number | null
          detalle: Json | null
          error: string | null
          estado: string
          id: number
          opcion: string | null
          shopify_id: string | null
          shopify_nombre: string | null
          shopify_url: string | null
          ticket_id: string
          tipo: string
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          creado_en?: string
          creado_por?: string | null
          creado_por_email?: string | null
          descuento?: number | null
          detalle?: Json | null
          error?: string | null
          estado?: string
          id?: never
          opcion?: string | null
          shopify_id?: string | null
          shopify_nombre?: string | null
          shopify_url?: string | null
          ticket_id: string
          tipo: string
          valor?: number | null
        }
        Update: {
          creado_en?: string
          creado_por?: string | null
          creado_por_email?: string | null
          descuento?: number | null
          detalle?: Json | null
          error?: string | null
          estado?: string
          id?: never
          opcion?: string | null
          shopify_id?: string | null
          shopify_nombre?: string | null
          shopify_url?: string | null
          ticket_id?: string
          tipo?: string
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "reverso_gestiones_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "reverso_tickets"
            referencedColumns: ["ticket_id"]
          },
        ]
      }
      reverso_nc_creadas: {
        Row: {
          creado_en: string | null
          creado_por: string | null
          creado_por_email: string | null
          error: string | null
          estado: string
          id: number
          nc_ns_id: string | null
          nc_ns_numero: string | null
          payload: Json | null
          ticket_id: string
          ubicacion_ns: string
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          creado_en?: string | null
          creado_por?: string | null
          creado_por_email?: string | null
          error?: string | null
          estado?: string
          id?: number
          nc_ns_id?: string | null
          nc_ns_numero?: string | null
          payload?: Json | null
          ticket_id: string
          ubicacion_ns: string
          valor?: number | null
        }
        Update: {
          creado_en?: string | null
          creado_por?: string | null
          creado_por_email?: string | null
          error?: string | null
          estado?: string
          id?: number
          nc_ns_id?: string | null
          nc_ns_numero?: string | null
          payload?: Json | null
          ticket_id?: string
          ubicacion_ns?: string
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "reverso_nc_creadas_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "reverso_tickets"
            referencedColumns: ["ticket_id"]
          },
        ]
      }
      reverso_recepcion_prendas: {
        Row: {
          comentario: string | null
          id: number
          producto_id: string | null
          resultado: string
          revisado_en: string | null
          revisado_por: string | null
          ticket_id: string | null
        }
        ComputedFields: never
        Insert: {
          comentario?: string | null
          id?: number
          producto_id?: string | null
          resultado: string
          revisado_en?: string | null
          revisado_por?: string | null
          ticket_id?: string | null
        }
        Update: {
          comentario?: string | null
          id?: number
          producto_id?: string | null
          resultado?: string
          revisado_en?: string | null
          revisado_por?: string | null
          ticket_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reverso_recepcion_prendas_producto_id_fkey"
            columns: ["producto_id"]
            isOneToOne: false
            referencedRelation: "reverso_ticket_productos"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "reverso_recepcion_prendas_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "reverso_recepciones"
            referencedColumns: ["ticket_id"]
          },
        ]
      }
      reverso_recepciones: {
        Row: {
          asignado_a: string
          asignado_email: string | null
          codigo_escaneado: string
          escaneado_en: string
          escaneado_por: string | null
          escaneado_por_email: string | null
          estado: string
          guia_real: string | null
          notas: string | null
          revisado_en: string | null
          ticket_id: string
        }
        ComputedFields: never
        Insert: {
          asignado_a: string
          asignado_email?: string | null
          codigo_escaneado: string
          escaneado_en?: string
          escaneado_por?: string | null
          escaneado_por_email?: string | null
          estado?: string
          guia_real?: string | null
          notas?: string | null
          revisado_en?: string | null
          ticket_id: string
        }
        Update: {
          asignado_a?: string
          asignado_email?: string | null
          codigo_escaneado?: string
          escaneado_en?: string
          escaneado_por?: string | null
          escaneado_por_email?: string | null
          estado?: string
          guia_real?: string | null
          notas?: string | null
          revisado_en?: string | null
          ticket_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "reverso_recepciones_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: true
            referencedRelation: "reverso_tickets"
            referencedColumns: ["ticket_id"]
          },
        ]
      }
      reverso_ticket_productos: {
        Row: {
          clasificacion: string | null
          comentario_cliente: string | null
          creado_en: string | null
          descuento: number | null
          es_garantia: boolean | null
          estado_aprobacion: string | null
          estado_calidad: string | null
          id: string
          linea_shopify_id: string | null
          motivo: string | null
          nombre: string | null
          nombre_nuevo: string | null
          precio_lista: number | null
          precio_nuevo: number | null
          precio_pagado: number | null
          sincronizado_en: string | null
          sku: string | null
          sku_nuevo: string | null
          ticket_id: string | null
          ubicacion_nc: string | null
        }
        ComputedFields: never
        Insert: {
          clasificacion?: string | null
          comentario_cliente?: string | null
          creado_en?: string | null
          descuento?: number | null
          es_garantia?: boolean | null
          estado_aprobacion?: string | null
          estado_calidad?: string | null
          id: string
          linea_shopify_id?: string | null
          motivo?: string | null
          nombre?: string | null
          nombre_nuevo?: string | null
          precio_lista?: number | null
          precio_nuevo?: number | null
          precio_pagado?: number | null
          sincronizado_en?: string | null
          sku?: string | null
          sku_nuevo?: string | null
          ticket_id?: string | null
          ubicacion_nc?: string | null
        }
        Update: {
          clasificacion?: string | null
          comentario_cliente?: string | null
          creado_en?: string | null
          descuento?: number | null
          es_garantia?: boolean | null
          estado_aprobacion?: string | null
          estado_calidad?: string | null
          id?: string
          linea_shopify_id?: string | null
          motivo?: string | null
          nombre?: string | null
          nombre_nuevo?: string | null
          precio_lista?: number | null
          precio_nuevo?: number | null
          precio_pagado?: number | null
          sincronizado_en?: string | null
          sku?: string | null
          sku_nuevo?: string | null
          ticket_id?: string | null
          ubicacion_nc?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reverso_ticket_productos_ticket_id_fkey"
            columns: ["ticket_id"]
            isOneToOne: false
            referencedRelation: "reverso_tickets"
            referencedColumns: ["ticket_id"]
          },
        ]
      }
      reverso_tickets: {
        Row: {
          actualizado_en: string | null
          cliente_documento: string | null
          cliente_email: string | null
          cliente_nombre: string | null
          cliente_telefono: string | null
          costo_logistica: number | null
          creado_en: string | null
          cruce_ns_en: string | null
          diferencia_valor: number | null
          es_cambio: boolean | null
          es_devolucion: boolean | null
          es_garantia: boolean | null
          es_retracto: boolean | null
          estado_aprobacion: string | null
          estado_autorizacion: string | null
          estado_calidad: string | null
          estado_guia: string | null
          estado_logistica: string | null
          estado_nota_credito: string | null
          estado_pago: string | null
          estado_reembolso: string | null
          estado_reingreso: string | null
          factura_es_mostrador: boolean | null
          factura_ns_cliente: string | null
          factura_ns_id: string | null
          factura_ns_numero: string | null
          finalizado_cliente_en: string | null
          finalizado_tienda_en: string | null
          guia_codigos: string[] | null
          guia_entregada_en: string | null
          guia_numero: string | null
          nc_ns_aplicada: boolean | null
          nc_ns_fecha: string | null
          nc_ns_id: string | null
          nc_ns_numero: string | null
          nc_ns_ubicacion: string | null
          nc_ns_valor: number | null
          nota_credito_numero: string | null
          nota_credito_valor: number | null
          pedido_nuevo: string | null
          pedido_nuevo_shopify_id: string | null
          pedido_original: string | null
          pedido_original_shopify_id: string | null
          raw: Json | null
          reemplazo_fecha: string | null
          reemplazo_order_id: string | null
          reemplazo_order_number: string | null
          reemplazo_revisado_en: string | null
          reemplazo_tipo: string | null
          reemplazo_valor: number | null
          reemplazo_vendedor: string | null
          referencia: string | null
          secuencia: number | null
          sincronizado_en: string | null
          ticket_id: string
          tipo: string | null
          total_a_pagar: number | null
          transportadora: string | null
          uds_devueltas: number | null
          uds_nuevas: number | null
          url_reverso: string | null
          valor_devuelto: number | null
          valor_nuevo: number | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string | null
          cliente_documento?: string | null
          cliente_email?: string | null
          cliente_nombre?: string | null
          cliente_telefono?: string | null
          costo_logistica?: number | null
          creado_en?: string | null
          cruce_ns_en?: string | null
          diferencia_valor?: number | null
          es_cambio?: boolean | null
          es_devolucion?: boolean | null
          es_garantia?: boolean | null
          es_retracto?: boolean | null
          estado_aprobacion?: string | null
          estado_autorizacion?: string | null
          estado_calidad?: string | null
          estado_guia?: string | null
          estado_logistica?: string | null
          estado_nota_credito?: string | null
          estado_pago?: string | null
          estado_reembolso?: string | null
          estado_reingreso?: string | null
          factura_es_mostrador?: boolean | null
          factura_ns_cliente?: string | null
          factura_ns_id?: string | null
          factura_ns_numero?: string | null
          finalizado_cliente_en?: string | null
          finalizado_tienda_en?: string | null
          guia_codigos?: string[] | null
          guia_entregada_en?: string | null
          guia_numero?: string | null
          nc_ns_aplicada?: boolean | null
          nc_ns_fecha?: string | null
          nc_ns_id?: string | null
          nc_ns_numero?: string | null
          nc_ns_ubicacion?: string | null
          nc_ns_valor?: number | null
          nota_credito_numero?: string | null
          nota_credito_valor?: number | null
          pedido_nuevo?: string | null
          pedido_nuevo_shopify_id?: string | null
          pedido_original?: string | null
          pedido_original_shopify_id?: string | null
          raw?: Json | null
          reemplazo_fecha?: string | null
          reemplazo_order_id?: string | null
          reemplazo_order_number?: string | null
          reemplazo_revisado_en?: string | null
          reemplazo_tipo?: string | null
          reemplazo_valor?: number | null
          reemplazo_vendedor?: string | null
          referencia?: string | null
          secuencia?: number | null
          sincronizado_en?: string | null
          ticket_id: string
          tipo?: string | null
          total_a_pagar?: number | null
          transportadora?: string | null
          uds_devueltas?: number | null
          uds_nuevas?: number | null
          url_reverso?: string | null
          valor_devuelto?: number | null
          valor_nuevo?: number | null
        }
        Update: {
          actualizado_en?: string | null
          cliente_documento?: string | null
          cliente_email?: string | null
          cliente_nombre?: string | null
          cliente_telefono?: string | null
          costo_logistica?: number | null
          creado_en?: string | null
          cruce_ns_en?: string | null
          diferencia_valor?: number | null
          es_cambio?: boolean | null
          es_devolucion?: boolean | null
          es_garantia?: boolean | null
          es_retracto?: boolean | null
          estado_aprobacion?: string | null
          estado_autorizacion?: string | null
          estado_calidad?: string | null
          estado_guia?: string | null
          estado_logistica?: string | null
          estado_nota_credito?: string | null
          estado_pago?: string | null
          estado_reembolso?: string | null
          estado_reingreso?: string | null
          factura_es_mostrador?: boolean | null
          factura_ns_cliente?: string | null
          factura_ns_id?: string | null
          factura_ns_numero?: string | null
          finalizado_cliente_en?: string | null
          finalizado_tienda_en?: string | null
          guia_codigos?: string[] | null
          guia_entregada_en?: string | null
          guia_numero?: string | null
          nc_ns_aplicada?: boolean | null
          nc_ns_fecha?: string | null
          nc_ns_id?: string | null
          nc_ns_numero?: string | null
          nc_ns_ubicacion?: string | null
          nc_ns_valor?: number | null
          nota_credito_numero?: string | null
          nota_credito_valor?: number | null
          pedido_nuevo?: string | null
          pedido_nuevo_shopify_id?: string | null
          pedido_original?: string | null
          pedido_original_shopify_id?: string | null
          raw?: Json | null
          reemplazo_fecha?: string | null
          reemplazo_order_id?: string | null
          reemplazo_order_number?: string | null
          reemplazo_revisado_en?: string | null
          reemplazo_tipo?: string | null
          reemplazo_valor?: number | null
          reemplazo_vendedor?: string | null
          referencia?: string | null
          secuencia?: number | null
          sincronizado_en?: string | null
          ticket_id?: string
          tipo?: string | null
          total_a_pagar?: number | null
          transportadora?: string | null
          uds_devueltas?: number | null
          uds_nuevas?: number | null
          url_reverso?: string | null
          valor_devuelto?: number | null
          valor_nuevo?: number | null
        }
        Relationships: []
      }
      role_permissions: {
        Row: {
          action_key: string
          granted: boolean
          id: string
          module_key: string
          role_id: string
        }
        ComputedFields: never
        Insert: {
          action_key: string
          granted?: boolean
          id?: string
          module_key: string
          role_id: string
        }
        Update: {
          action_key?: string
          granted?: boolean
          id?: string
          module_key?: string
          role_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "role_permissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      roles: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_system_role: boolean
          key: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_system_role?: boolean
          key: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_system_role?: boolean
          key?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      rpc_defs_backup_20260723: {
        Row: {
          definicion: string | null
          firma: string | null
          proname: unknown
          respaldado_en: string | null
        }
        ComputedFields: never
        Insert: {
          definicion?: string | null
          firma?: string | null
          proname?: unknown
          respaldado_en?: string | null
        }
        Update: {
          definicion?: string | null
          firma?: string | null
          proname?: unknown
          respaldado_en?: string | null
        }
        Relationships: []
      }
      sales_fact: {
        Row: {
          created_at: string | null
          gross_sales: number | null
          id: string
          location_id: string | null
          order_date: string | null
          order_id: string | null
          quantity: number | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          gross_sales?: number | null
          id?: string
          location_id?: string | null
          order_date?: string | null
          order_id?: string | null
          quantity?: number | null
          variant_id?: string | null
        }
        Update: {
          created_at?: string | null
          gross_sales?: number | null
          id?: string
          location_id?: string | null
          order_date?: string | null
          order_id?: string | null
          quantity?: number | null
          variant_id?: string | null
        }
        Relationships: []
      }
      shopify_inventario_actual: {
        Row: {
          available: number | null
          committed: number | null
          location_id: string
          on_hand: number | null
          product_id: string | null
          sku: string | null
          tomado_en: string
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          available?: number | null
          committed?: number | null
          location_id: string
          on_hand?: number | null
          product_id?: string | null
          sku?: string | null
          tomado_en?: string
          variant_id: string
        }
        Update: {
          available?: number | null
          committed?: number | null
          location_id?: string
          on_hand?: number | null
          product_id?: string | null
          sku?: string | null
          tomado_en?: string
          variant_id?: string
        }
        Relationships: []
      }
      shopify_orders: {
        Row: {
          created_at: string | null
          id: string
          name: string | null
          shopify_id: string | null
          total_price: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id?: string
          name?: string | null
          shopify_id?: string | null
          total_price?: number | null
        }
        Update: {
          created_at?: string | null
          id?: string
          name?: string | null
          shopify_id?: string | null
          total_price?: number | null
        }
        Relationships: []
      }
      shopify_precio_actual: {
        Row: {
          compare_at: number | null
          leido_en: string
          price: number
          product_id: string
          sku: string
          tags: string[]
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          compare_at?: number | null
          leido_en?: string
          price: number
          product_id: string
          sku: string
          tags?: string[]
          variant_id: string
        }
        Update: {
          compare_at?: number | null
          leido_en?: string
          price?: number
          product_id?: string
          sku?: string
          tags?: string[]
          variant_id?: string
        }
        Relationships: []
      }
      shopify_reembolso_lineas: {
        Row: {
          cantidad: number | null
          id: number
          refund_id: string | null
          sku: string | null
          valor: number | null
        }
        ComputedFields: never
        Insert: {
          cantidad?: number | null
          id?: number
          refund_id?: string | null
          sku?: string | null
          valor?: number | null
        }
        Update: {
          cantidad?: number | null
          id?: number
          refund_id?: string | null
          sku?: string | null
          valor?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "shopify_reembolso_lineas_refund_id_fkey"
            columns: ["refund_id"]
            isOneToOne: false
            referencedRelation: "shopify_reembolsos"
            referencedColumns: ["refund_id"]
          },
        ]
      }
      shopify_reembolsos: {
        Row: {
          creado_en: string
          es_online: boolean | null
          excluido: boolean
          motivo_exclusion: string | null
          order_number: string | null
          refund_id: string
          shopify_order_id: string
          sincronizado_en: string | null
          uds: number
          valor: number
        }
        ComputedFields: never
        Insert: {
          creado_en: string
          es_online?: boolean | null
          excluido?: boolean
          motivo_exclusion?: string | null
          order_number?: string | null
          refund_id: string
          shopify_order_id: string
          sincronizado_en?: string | null
          uds?: number
          valor?: number
        }
        Update: {
          creado_en?: string
          es_online?: boolean | null
          excluido?: boolean
          motivo_exclusion?: string | null
          order_number?: string | null
          refund_id?: string
          shopify_order_id?: string
          sincronizado_en?: string | null
          uds?: number
          valor?: number
        }
        Relationships: []
      }
      so_pedido_cancelado: {
        Row: {
          cancelado_en: string | null
          cerrada_en: string | null
          detectado_en: string
          estado_ns: string | null
          fecha_so: string | null
          monto_con_iva: number | null
          pedido: string
          so_tranid: string
          ultima_deteccion: string
        }
        ComputedFields: never
        Insert: {
          cancelado_en?: string | null
          cerrada_en?: string | null
          detectado_en?: string
          estado_ns?: string | null
          fecha_so?: string | null
          monto_con_iva?: number | null
          pedido: string
          so_tranid: string
          ultima_deteccion?: string
        }
        Update: {
          cancelado_en?: string | null
          cerrada_en?: string | null
          detectado_en?: string
          estado_ns?: string | null
          fecha_so?: string | null
          monto_con_iva?: number | null
          pedido?: string
          so_tranid?: string
          ultima_deteccion?: string
        }
        Relationships: []
      }
      staff_members: {
        Row: {
          canal: string | null
          created_at: string | null
          email: string | null
          id: string
          is_active: boolean | null
          location_id: string | null
          netsuite_employee_id: string | null
          nombre: string
          rol: string
          shopify_user_id: string
          tipo_contrato: string | null
          updated_at: string | null
          zona: string | null
        }
        ComputedFields: never
        Insert: {
          canal?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          location_id?: string | null
          netsuite_employee_id?: string | null
          nombre: string
          rol?: string
          shopify_user_id: string
          tipo_contrato?: string | null
          updated_at?: string | null
          zona?: string | null
        }
        Update: {
          canal?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          is_active?: boolean | null
          location_id?: string | null
          netsuite_employee_id?: string | null
          nombre?: string
          rol?: string
          shopify_user_id?: string
          tipo_contrato?: string | null
          updated_at?: string | null
          zona?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "staff_members_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "staff_members_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "v_locations_allocation_config"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "staff_members_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: false
            referencedRelation: "v_ubicaciones_gestion"
            referencedColumns: ["location_id"]
          },
        ]
      }
      store_action_stamps: {
        Row: {
          active: boolean
          anio: number | null
          cerrado_at: string | null
          id: string
          location_name: string
          mes: number | null
          nota: string | null
          pct_al_marcar: number | null
          stamped_at: string
          venta_al_marcar: number | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          anio?: number | null
          cerrado_at?: string | null
          id?: string
          location_name: string
          mes?: number | null
          nota?: string | null
          pct_al_marcar?: number | null
          stamped_at?: string
          venta_al_marcar?: number | null
        }
        Update: {
          active?: boolean
          anio?: number | null
          cerrado_at?: string | null
          id?: string
          location_name?: string
          mes?: number | null
          nota?: string | null
          pct_al_marcar?: number | null
          stamped_at?: string
          venta_al_marcar?: number | null
        }
        Relationships: []
      }
      store_allocation_params: {
        Row: {
          activa: boolean
          capacidad_maxima_unidades: number | null
          colchon_cedi_semanas: number
          created_at: string
          es_cedi: boolean
          es_outlet: boolean
          id: string
          location_id: string
          mod_default: number
          mod_por_categoria: Json | null
          puede_ser_destino: boolean
          puede_ser_origen: boolean
          tier: string
          updated_at: string
          wos_objetivo_por_categoria: Json | null
          wos_objetivo_semanas: number
        }
        ComputedFields: never
        Insert: {
          activa?: boolean
          capacidad_maxima_unidades?: number | null
          colchon_cedi_semanas?: number
          created_at?: string
          es_cedi?: boolean
          es_outlet?: boolean
          id?: string
          location_id: string
          mod_default?: number
          mod_por_categoria?: Json | null
          puede_ser_destino?: boolean
          puede_ser_origen?: boolean
          tier: string
          updated_at?: string
          wos_objetivo_por_categoria?: Json | null
          wos_objetivo_semanas?: number
        }
        Update: {
          activa?: boolean
          capacidad_maxima_unidades?: number | null
          colchon_cedi_semanas?: number
          created_at?: string
          es_cedi?: boolean
          es_outlet?: boolean
          id?: string
          location_id?: string
          mod_default?: number
          mod_por_categoria?: Json | null
          puede_ser_destino?: boolean
          puede_ser_origen?: boolean
          tier?: string
          updated_at?: string
          wos_objetivo_por_categoria?: Json | null
          wos_objetivo_semanas?: number
        }
        Relationships: [
          {
            foreignKeyName: "store_allocation_params_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: true
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "store_allocation_params_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: true
            referencedRelation: "v_locations_allocation_config"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "store_allocation_params_location_id_fkey"
            columns: ["location_id"]
            isOneToOne: true
            referencedRelation: "v_ubicaciones_gestion"
            referencedColumns: ["location_id"]
          },
        ]
      }
      store_traffic: {
        Row: {
          created_at: string
          entradas: number
          fecha: string
          fuente: string
          hora_inicio: string
          id: number
          location_id: string
          minutos: number
          salidas: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          entradas?: number
          fecha: string
          fuente?: string
          hora_inicio: string
          id?: never
          location_id: string
          minutos?: number
          salidas?: number
        }
        Update: {
          created_at?: string
          entradas?: number
          fecha?: string
          fuente?: string
          hora_inicio?: string
          id?: never
          location_id?: string
          minutos?: number
          salidas?: number
        }
        Relationships: []
      }
      sync_inventario_ns_ultimo: {
        Row: {
          fisico: number
          item_id: number
          sku: string | null
          visto_en: string
        }
        ComputedFields: never
        Insert: {
          fisico: number
          item_id: number
          sku?: string | null
          visto_en?: string
        }
        Update: {
          fisico?: number
          item_id?: number
          sku?: string | null
          visto_en?: string
        }
        Relationships: []
      }
      sync_inventario_shopify_config: {
        Row: {
          id: number
          modo: string
          tope_ajustes: number
          ultima_completa: string | null
          ultima_corrida: string | null
        }
        ComputedFields: never
        Insert: {
          id?: number
          modo?: string
          tope_ajustes?: number
          ultima_completa?: string | null
          ultima_corrida?: string | null
        }
        Update: {
          id?: number
          modo?: string
          tope_ajustes?: number
          ultima_completa?: string | null
          ultima_corrida?: string | null
        }
        Relationships: []
      }
      sync_inventario_shopify_log: {
        Row: {
          aplicado: boolean
          corrida_en: string
          delta: number | null
          documentos: Json | null
          error: string | null
          id: number
          modo: string
          motivo_texto: string | null
          motivo_tipo: string | null
          nombre: string | null
          ns_comprometido: number | null
          ns_fisico: number | null
          referencia_shopify: string | null
          shopify_antes: number | null
          shopify_objetivo: number | null
          sku: string
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          aplicado?: boolean
          corrida_en: string
          delta?: number | null
          documentos?: Json | null
          error?: string | null
          id?: number
          modo: string
          motivo_texto?: string | null
          motivo_tipo?: string | null
          nombre?: string | null
          ns_comprometido?: number | null
          ns_fisico?: number | null
          referencia_shopify?: string | null
          shopify_antes?: number | null
          shopify_objetivo?: number | null
          sku: string
          variant_id?: string | null
        }
        Update: {
          aplicado?: boolean
          corrida_en?: string
          delta?: number | null
          documentos?: Json | null
          error?: string | null
          id?: number
          modo?: string
          motivo_texto?: string | null
          motivo_tipo?: string | null
          nombre?: string | null
          ns_comprometido?: number | null
          ns_fisico?: number | null
          referencia_shopify?: string | null
          shopify_antes?: number | null
          shopify_objetivo?: number | null
          sku?: string
          variant_id?: string | null
        }
        Relationships: []
      }
      traffic_ingest_config: {
        Row: {
          created_at: string
          id: number
          token: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: number
          token?: string
        }
        Update: {
          created_at?: string
          id?: number
          token?: string
        }
        Relationships: []
      }
      transfer_cost_matrix: {
        Row: {
          costo_por_unidad_cop: number
          created_at: string
          destino_location_id: string
          id: string
          lead_time_dias: number
          origen_location_id: string
          prioridad: number
          updated_at: string
          zona_destino: string | null
          zona_origen: string | null
        }
        ComputedFields: never
        Insert: {
          costo_por_unidad_cop?: number
          created_at?: string
          destino_location_id: string
          id?: string
          lead_time_dias?: number
          origen_location_id: string
          prioridad?: number
          updated_at?: string
          zona_destino?: string | null
          zona_origen?: string | null
        }
        Update: {
          costo_por_unidad_cop?: number
          created_at?: string
          destino_location_id?: string
          id?: string
          lead_time_dias?: number
          origen_location_id?: string
          prioridad?: number
          updated_at?: string
          zona_destino?: string | null
          zona_origen?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transfer_cost_matrix_destino_location_id_fkey"
            columns: ["destino_location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "transfer_cost_matrix_destino_location_id_fkey"
            columns: ["destino_location_id"]
            isOneToOne: false
            referencedRelation: "v_locations_allocation_config"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "transfer_cost_matrix_destino_location_id_fkey"
            columns: ["destino_location_id"]
            isOneToOne: false
            referencedRelation: "v_ubicaciones_gestion"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "transfer_cost_matrix_origen_location_id_fkey"
            columns: ["origen_location_id"]
            isOneToOne: false
            referencedRelation: "locations"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "transfer_cost_matrix_origen_location_id_fkey"
            columns: ["origen_location_id"]
            isOneToOne: false
            referencedRelation: "v_locations_allocation_config"
            referencedColumns: ["location_id"]
          },
          {
            foreignKeyName: "transfer_cost_matrix_origen_location_id_fkey"
            columns: ["origen_location_id"]
            isOneToOne: false
            referencedRelation: "v_ubicaciones_gestion"
            referencedColumns: ["location_id"]
          },
        ]
      }
      traslados_salida_config: {
        Row: {
          activo_desde: string
          id: number
          modo: string
          ultima_corrida: string | null
        }
        ComputedFields: never
        Insert: {
          activo_desde?: string
          id?: number
          modo?: string
          ultima_corrida?: string | null
        }
        Update: {
          activo_desde?: string
          id?: number
          modo?: string
          ultima_corrida?: string | null
        }
        Relationships: []
      }
      traslados_salida_config_hist: {
        Row: {
          activo_desde_antes: string | null
          activo_desde_despues: string | null
          aplicacion: string | null
          cambiado_en: string
          id: number
          modo_antes: string | null
          modo_despues: string | null
          rol_db: string | null
          usuario: string | null
        }
        ComputedFields: never
        Insert: {
          activo_desde_antes?: string | null
          activo_desde_despues?: string | null
          aplicacion?: string | null
          cambiado_en?: string
          id?: number
          modo_antes?: string | null
          modo_despues?: string | null
          rol_db?: string | null
          usuario?: string | null
        }
        Update: {
          activo_desde_antes?: string | null
          activo_desde_despues?: string | null
          aplicacion?: string | null
          cambiado_en?: string
          id?: number
          modo_antes?: string | null
          modo_despues?: string | null
          rol_db?: string | null
          usuario?: string | null
        }
        Relationships: []
      }
      traslados_salida_guayabal: {
        Row: {
          actualizado_en: string
          cerrado: boolean
          creado_ns: string | null
          creado_por: string | null
          descontado_shopify: number
          despachado: number
          destino: string | null
          estado_to: string | null
          fecha: string | null
          historico: boolean
          item_id: number
          nombre: string | null
          ordenado: number
          primera_vez: string
          reservado_shopify: number
          sku: string | null
          to_id: number
          tranid: string
          ultimo_error: string | null
        }
        ComputedFields: never
        Insert: {
          actualizado_en?: string
          cerrado?: boolean
          creado_ns?: string | null
          creado_por?: string | null
          descontado_shopify?: number
          despachado?: number
          destino?: string | null
          estado_to?: string | null
          fecha?: string | null
          historico?: boolean
          item_id: number
          nombre?: string | null
          ordenado?: number
          primera_vez?: string
          reservado_shopify?: number
          sku?: string | null
          to_id: number
          tranid: string
          ultimo_error?: string | null
        }
        Update: {
          actualizado_en?: string
          cerrado?: boolean
          creado_ns?: string | null
          creado_por?: string | null
          descontado_shopify?: number
          despachado?: number
          destino?: string | null
          estado_to?: string | null
          fecha?: string | null
          historico?: boolean
          item_id?: number
          nombre?: string | null
          ordenado?: number
          primera_vez?: string
          reservado_shopify?: number
          sku?: string | null
          to_id?: number
          tranid?: string
          ultimo_error?: string | null
        }
        Relationships: []
      }
      traslados_salida_log: {
        Row: {
          accion: string
          cantidad: number
          corrida_en: string
          error: string | null
          id: number
          item_id: number | null
          modo: string
          ok: boolean
          sku: string | null
          to_id: number | null
          tranid: string | null
        }
        ComputedFields: never
        Insert: {
          accion: string
          cantidad: number
          corrida_en?: string
          error?: string | null
          id?: number
          item_id?: number | null
          modo: string
          ok?: boolean
          sku?: string | null
          to_id?: number | null
          tranid?: string | null
        }
        Update: {
          accion?: string
          cantidad?: number
          corrida_en?: string
          error?: string | null
          id?: number
          item_id?: number | null
          modo?: string
          ok?: boolean
          sku?: string | null
          to_id?: number | null
          tranid?: string | null
        }
        Relationships: []
      }
      user_permission_overrides: {
        Row: {
          action_key: string
          created_at: string
          created_by: string | null
          granted: boolean
          id: string
          module_key: string
          reason: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_key: string
          created_at?: string
          created_by?: string | null
          granted: boolean
          id?: string
          module_key: string
          reason?: string | null
          user_id: string
        }
        Update: {
          action_key?: string
          created_at?: string
          created_by?: string | null
          granted?: boolean
          id?: string
          module_key?: string
          reason?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_permission_overrides_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "v_usuarios_gestion"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_permission_overrides_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "v_usuarios_gestion"
            referencedColumns: ["user_id"]
          },
        ]
      }
      user_profiles: {
        Row: {
          created_at: string
          full_name: string | null
          invited_at: string | null
          invited_by: string | null
          is_active: boolean
          last_login_at: string | null
          role_id: string | null
          scope_location_ids: string[] | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string | null
          invited_at?: string | null
          invited_by?: string | null
          is_active?: boolean
          last_login_at?: string | null
          role_id?: string | null
          scope_location_ids?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          invited_at?: string | null
          invited_by?: string | null
          is_active?: boolean
          last_login_at?: string | null
          role_id?: string | null
          scope_location_ids?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_profiles_invited_by_fkey"
            columns: ["invited_by"]
            isOneToOne: false
            referencedRelation: "v_usuarios_gestion"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "user_profiles_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "user_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "v_usuarios_gestion"
            referencedColumns: ["user_id"]
          },
        ]
      }
      vendedores_netsuite: {
        Row: {
          activo: boolean
          actualizado_en: string
          codigo_cajero: string
          creado_en: string
          es_vendedor: boolean
          id: number
          netsuite_employee_id: string | null
          nombre: string
          staff_member_id: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean
          actualizado_en?: string
          codigo_cajero: string
          creado_en?: string
          es_vendedor?: boolean
          id?: number
          netsuite_employee_id?: string | null
          nombre: string
          staff_member_id?: string | null
        }
        Update: {
          activo?: boolean
          actualizado_en?: string
          codigo_cajero?: string
          creado_en?: string
          es_vendedor?: boolean
          id?: number
          netsuite_employee_id?: string | null
          nombre?: string
          staff_member_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vendedores_netsuite_staff_member_id_fkey"
            columns: ["staff_member_id"]
            isOneToOne: false
            referencedRelation: "staff_members"
            referencedColumns: ["id"]
          },
        ]
      }
      ventas_anuladas_netsuite: {
        Row: {
          cobertura: number | null
          detectado_at: string
          fecha_factura: string | null
          fecha_nota: string | null
          id: number
          location_id: string | null
          monto_nota: number | null
          motivo: string
          nota_credito_id: string | null
          nota_credito_tranid: string | null
          shopify_order_id: string | null
          tienda: string | null
          total_price: number | null
          tranid: string
        }
        ComputedFields: never
        Insert: {
          cobertura?: number | null
          detectado_at?: string
          fecha_factura?: string | null
          fecha_nota?: string | null
          id?: number
          location_id?: string | null
          monto_nota?: number | null
          motivo?: string
          nota_credito_id?: string | null
          nota_credito_tranid?: string | null
          shopify_order_id?: string | null
          tienda?: string | null
          total_price?: number | null
          tranid: string
        }
        Update: {
          cobertura?: number | null
          detectado_at?: string
          fecha_factura?: string | null
          fecha_nota?: string | null
          id?: number
          location_id?: string | null
          monto_nota?: number | null
          motivo?: string
          nota_credito_id?: string | null
          nota_credito_tranid?: string | null
          shopify_order_id?: string | null
          tienda?: string | null
          total_price?: number | null
          tranid?: string
        }
        Relationships: []
      }
      ventas_descartadas: {
        Row: {
          descartado_at: string
          fecha_corte: string | null
          fecha_pedido: string | null
          id: number
          location_id: string | null
          order_number: string | null
          shopify_order_id: string
          tienda: string | null
          total_price: number | null
        }
        ComputedFields: never
        Insert: {
          descartado_at?: string
          fecha_corte?: string | null
          fecha_pedido?: string | null
          id?: number
          location_id?: string | null
          order_number?: string | null
          shopify_order_id: string
          tienda?: string | null
          total_price?: number | null
        }
        Update: {
          descartado_at?: string
          fecha_corte?: string | null
          fecha_pedido?: string | null
          id?: number
          location_id?: string | null
          order_number?: string | null
          shopify_order_id?: string
          tienda?: string | null
          total_price?: number | null
        }
        Relationships: []
      }
      whatsapp_consultas: {
        Row: {
          comando: string | null
          created_at: string | null
          error: string | null
          id: string
          nombre: string | null
          numero: string
          respondido: boolean | null
          texto_recibido: string | null
        }
        ComputedFields: never
        Insert: {
          comando?: string | null
          created_at?: string | null
          error?: string | null
          id?: string
          nombre?: string | null
          numero: string
          respondido?: boolean | null
          texto_recibido?: string | null
        }
        Update: {
          comando?: string | null
          created_at?: string | null
          error?: string | null
          id?: string
          nombre?: string | null
          numero?: string
          respondido?: boolean | null
          texto_recibido?: string | null
        }
        Relationships: []
      }
      whatsapp_destinatarios: {
        Row: {
          activo: boolean | null
          created_at: string | null
          id: string
          nombre: string
          numero: string
          reportes: Json | null
          tipo_reporte: string | null
        }
        ComputedFields: never
        Insert: {
          activo?: boolean | null
          created_at?: string | null
          id?: string
          nombre: string
          numero: string
          reportes?: Json | null
          tipo_reporte?: string | null
        }
        Update: {
          activo?: boolean | null
          created_at?: string | null
          id?: string
          nombre?: string
          numero?: string
          reportes?: Json | null
          tipo_reporte?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      alertas_distribucion: {
        Row: {
          alerta: string | null
          canal: string | null
          ciudad: string | null
          color: string | null
          image_url: string | null
          linea: string | null
          location_id: string | null
          producto: string | null
          ritmo_linea_tienda: number | null
          ritmo_red: number | null
          ritmo_semanal: number | null
          severidad: number | null
          sku: string | null
          stock: number | null
          stock_red_cedible: number | null
          talla: string | null
          tienda: string | null
          tiendas_vendiendo: number | null
          tiene_solucion: boolean | null
          tier: string | null
          uds_28d: number | null
          venta_perdida_semanal: number | null
          wos: number | null
          wos_objetivo: number | null
          zona: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      alertas_por_tienda: {
        Row: {
          agotados: number | null
          agotados_con_stock: number | null
          canal: string | null
          ciudad: string | null
          impulsar: number | null
          location_id: string | null
          prioridad: number | null
          quiebres: number | null
          sobrestock: number | null
          tienda: string | null
          tier: string | null
          total_alertas: number | null
          uds_impulsar: number | null
          uds_perdidas_semana: number | null
          uds_sobrestock: number | null
          zona: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      allocation_suggestions: {
        Row: {
          sku: string | null
          source_coverage_days: number | null
          source_location: string | null
          source_stock: number | null
          suggested_transfer_qty: number | null
          target_coverage_days: number | null
          target_daily_rate: number | null
          target_location: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      categoria_desempeno: {
        Row: {
          bajo: number | null
          bueno: number | null
          categoria: string | null
          categoria_padre: string | null
          cobertura_ajustada: number | null
          cobertura_critica: number | null
          destallados: number | null
          excelente: number | null
          genero_norm: string | null
          mix_online_pct: number | null
          pct_full_prom: number | null
          productos: number | null
          regular: number | null
          revisar_online: number | null
          ros_full_mediano: number | null
          ros_mediano: number | null
          ros_online_mediano: number | null
          ros_rebajado_mediano: number | null
          ros_tienda_mediano: number | null
          sell_through_mediano: number | null
          semanas_prom: number | null
          st_online_mediano: number | null
          st_tienda_mediano: number | null
          stock_actual: number | null
          stock_en_riesgo: number | null
          stock_online: number | null
          stock_tienda: number | null
          uds_activacion: number | null
          uds_full: number | null
          uds_online: number | null
          uds_outlet: number | null
          uds_rebaja: number | null
          uds_rebajada: number | null
          uds_tienda: number | null
          uds_vendidas: number | null
          wos_mediano: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      coleccion_cobertura_red: {
        Row: {
          cobertura_min: number | null
          cobertura_ponderada: number | null
          cobertura_prom: number | null
          coleccion: string | null
          con_ventana: number | null
          indice_meta_prom: number | null
          pct_perdido_sobre_vendido: number | null
          perdida_en_buenos: number | null
          prod_baja_cobertura: number | null
          productos: number | null
          vendido: number | null
          venta_perdida_est: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      diagnostico_variantes_huerfanas: {
        Row: {
          diagnostico: string | null
          linea: string | null
          lineas: number | null
          primera_venta: string | null
          producto: string | null
          sku: string | null
          ultima_venta: string | null
          unidades: number | null
          variant_id: string | null
          variant_id_actual: string | null
          venta_neta: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      estado_frescura_inventario: {
        Row: {
          conciliacion_ejecutada_bog: string | null
          conciliacion_estado: string | null
          conciliacion_fecha: string | null
          fecha_hoy: string | null
          mv_estado: string | null
          mv_refrescada_bog: string | null
          netsuite_dias_antiguedad: number | null
          netsuite_fecha: string | null
          semaforo: string | null
          snapshot_estado: string | null
          snapshot_fecha: string | null
          snapshot_filas: number | null
          snapshot_filas_tipicas: number | null
          snapshot_pct: number | null
          snapshot_ubic_tipicas: number | null
          snapshot_ubicaciones: number | null
          snapshot_variantes: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      linea_360: {
        Row: {
          bod_exportaciones: number | null
          bod_principal: number | null
          bod_reserva: number | null
          bod_tiendas: number | null
          categoria_padre: string | null
          desc_activacion_pct: number | null
          fecha_snapshot_bodega: string | null
          genero_norm: string | null
          indice_meta: number | null
          indice_total: number | null
          mix_online_pct: number | null
          n_cobertura_ajustada: number | null
          n_cobertura_critica: number | null
          n_colecciones: number | null
          n_con_ventana: number | null
          n_en_curso: number | null
          n_productos: number | null
          n_repetir: number | null
          n_revisar_cantidad: number | null
          n_revisar_concepto: number | null
          n_revisar_precio: number | null
          objetivo_unidades: number | null
          pct_activacion: number | null
          pct_evacuado_120d: number | null
          pct_rebaja: number | null
          pct_venta_full: number | null
          pct_venta_sana: number | null
          producido: number | null
          semanas_prom: number | null
          sin_evacuar: number | null
          st_disponibilizado: number | null
          st_total: number | null
          stock_detenido: number | null
          stock_disponibilizado: number | null
          stock_online: number | null
          stock_tiendas: number | null
          stock_total: number | null
          uds_online: number | null
          uds_revisar_cantidad: number | null
          uds_revisar_concepto: number | null
          uds_tienda: number | null
          unidades_activacion: number | null
          unidades_full: number | null
          unidades_rebaja: number | null
          vendido: number | null
          vendido_120d: number | null
          wos_prom: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      linea_curva_tallas: {
        Row: {
          aplica_curva: boolean | null
          cargadas: number | null
          categoria_padre: string | null
          desvio_pts: number | null
          genero_norm: string | null
          n_productos: number | null
          n_tallas: number | null
          pct_cargado: number | null
          pct_demanda: number | null
          pct_online: number | null
          productos: number | null
          rank_mas_quedada: number | null
          rank_mas_rapida: number | null
          sell_through: number | null
          stock: number | null
          talla: string | null
          uds_vendidas_linea: number | null
          variantes_agotadas: number | null
          vendidas: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      mayorista_ordenes_duplicadas: {
        Row: {
          fecha: string | null
          motivo: string | null
          orden_relacionada: string | null
          padre_id: string | null
          pedido: number | null
          so_id: string | null
          tranid: string | null
          valor: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      mv_distribucion_sku_tienda: {
        Row: {
          coleccion: string | null
          desenlace: string | null
          dias_en_red: number | null
          fecha_llegada: string | null
          genero_norm: string | null
          linea: string | null
          location_id: string | null
          n_envios: number | null
          precio: number | null
          primera_salida: string | null
          primera_salida_outlet: string | null
          primera_venta: string | null
          product_id: string | null
          producto: string | null
          sell_through: number | null
          sku: string | null
          stock_actual: number | null
          talla: string | null
          tienda: string | null
          tipo_tienda: string | null
          uds_a_otra_tienda: number | null
          uds_a_outlet: number | null
          uds_dia: number | null
          uds_fuera_ventana: number | null
          uds_full: number | null
          uds_promo: number | null
          uds_rebaja: number | null
          uds_recibidas: number | null
          uds_salieron: number | null
          uds_vendidas: number | null
          uds_vendidas_total: number | null
          ultima_entrada: string | null
          ultima_venta: string | null
          valor_vendido: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      mv_producto_clasificacion: {
        Row: {
          anio: number | null
          base_cohorte: string | null
          calculado_en: string | null
          categoria_padre: string | null
          category: string | null
          cobertura: string | null
          coleccion: string | null
          desempeno: string | null
          dias_en_venta: number | null
          estado_online: string | null
          estado_tallas: string | null
          estuvo_en_online: boolean | null
          estuvo_en_tienda: boolean | null
          fecha_inicio: string | null
          fuera_de_ventana: boolean | null
          genero: string | null
          genero_norm: string | null
          image_url: string | null
          indice_full: number | null
          indice_online: number | null
          indice_rebajado: number | null
          indice_tienda: number | null
          indice_total: number | null
          integridad_tallas: number | null
          med_pctfull_cohorte: number | null
          med_st_cohorte: number | null
          mix_online_cat: number | null
          mix_online_pct: number | null
          n_cohorte: number | null
          pct_activacion: number | null
          pct_onl_full: number | null
          pct_rebaja: number | null
          pct_tie_full: number | null
          pct_venta_full: number | null
          perfil_canal: string | null
          product_id: string | null
          profundidad_desc_pct: number | null
          ratio_cobertura: number | null
          ros_full: number | null
          ros_online: number | null
          ros_rebajado: number | null
          ros_tienda: number | null
          ros_total: number | null
          sell_through_pct: number | null
          semanas_en_venta: number | null
          semanas_full: number | null
          semanas_objetivo: number | null
          semanas_rebajada: number | null
          st_online_pct: number | null
          st_tienda_pct: number | null
          stock_actual: number | null
          stock_online: number | null
          stock_outlet: number | null
          stock_tienda: number | null
          tallas_con_stock: number | null
          tallas_totales: number | null
          tiendas_con_stock: number | null
          tiendas_con_venta: number | null
          tipo: string | null
          title: string | null
          uds_onl_activacion: number | null
          uds_onl_full: number | null
          uds_onl_rebaja: number | null
          uds_online: number | null
          uds_outlet: number | null
          uds_tie_activacion: number | null
          uds_tie_full: number | null
          uds_tie_rebaja: number | null
          uds_tienda: number | null
          unidades_activacion: number | null
          unidades_full: number | null
          unidades_rebaja: number | null
          unidades_rebajada: number | null
          unidades_vendidas: number | null
          vendio_full: boolean | null
          vendio_rebajada: boolean | null
          wos: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      netsuite_items_sku: {
        Row: {
          coleccion: string | null
          coleccion_sku: string | null
          coleccion_temporada: string | null
          color: string | null
          composicion: string | null
          costo: number | null
          costo_promedio: number | null
          creado_en_ns: string | null
          es_inactivo: boolean | null
          fecha_ingreso: string | null
          genero: string | null
          item_id: string | null
          item_type: string | null
          linea: string | null
          modificado_en_ns: string | null
          n_activos: number | null
          n_articulos: number | null
          nombre: string | null
          nombre_mostrar: string | null
          parent_id: string | null
          proveedor: string | null
          referencia: string | null
          sincronizado_en: string | null
          sku: string | null
          sku_raw: string | null
          sub_tipo: string | null
          talla: string | null
          talla_mx: string | null
          tipo: string | null
          ultimo_precio_compra: number | null
          upc: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      producto_360: {
        Row: {
          anio: number | null
          asignado_online: number | null
          asignado_tienda: number | null
          base_cohorte: string | null
          bod_exportaciones: number | null
          bod_principal: number | null
          bod_reserva: number | null
          bod_tiendas: number | null
          calculado_en: string | null
          categoria_padre: string | null
          category: string | null
          cobertura: string | null
          coleccion: string | null
          desc_activacion_online_pct: number | null
          desc_activacion_pct: number | null
          desc_activacion_tienda_pct: number | null
          desempeno: string | null
          diagnostico: string | null
          dias_en_venta: number | null
          dias_medidos: number | null
          estado_online: string | null
          estado_tallas: string | null
          fecha_inicio: string | null
          fecha_snapshot_bodega: string | null
          fuera_de_ventana: boolean | null
          genero_norm: string | null
          image_url: string | null
          indice_full: number | null
          indice_meta: number | null
          indice_online: number | null
          indice_rebajado: number | null
          indice_tienda: number | null
          indice_total: number | null
          integridad_tallas: number | null
          med_pctfull_cohorte: number | null
          med_st_cohorte: number | null
          meta_st: number | null
          mix_online_cat: number | null
          mix_online_pct: number | null
          n_cohorte: number | null
          objetivo_dia: number | null
          objetivo_dia_online: number | null
          objetivo_dia_tienda: number | null
          objetivo_online_semana: number | null
          objetivo_tienda_semana: number | null
          objetivo_unidades: number | null
          pct_activacion: number | null
          pct_activacion_online: number | null
          pct_activacion_tienda: number | null
          pct_evacuado_120d: number | null
          pct_proyectado_120d: number | null
          pct_rebaja: number | null
          pct_venta_full: number | null
          pct_venta_sana: number | null
          percentil_catalogo: number | null
          perfil_canal: string | null
          peso_online: number | null
          producido: number | null
          product_id: string | null
          profundidad_desc_pct: number | null
          ratio_cobertura: number | null
          ritmo_dia: number | null
          ritmo_dia_online: number | null
          ritmo_dia_tienda: number | null
          ros_full: number | null
          ros_online: number | null
          ros_rebajado: number | null
          ros_tienda: number | null
          ros_total: number | null
          sell_through_pct: number | null
          semanas_en_venta: number | null
          semanas_objetivo: number | null
          semanas_restantes: number | null
          sin_evacuar: number | null
          st_disponibilizado: number | null
          st_online_pct: number | null
          st_tienda_pct: number | null
          st_total: number | null
          stock_actual: number | null
          stock_bodegas: number | null
          stock_detenido: number | null
          stock_disponibilizado: number | null
          stock_online: number | null
          stock_outlet: number | null
          stock_tienda: number | null
          stock_tiendas: number | null
          stock_total: number | null
          tallas_con_stock: number | null
          tallas_totales: number | null
          tiendas_con_stock: number | null
          tiendas_con_venta: number | null
          title: string | null
          uds_120d: number | null
          uds_onl_activacion: number | null
          uds_onl_full: number | null
          uds_onl_rebaja: number | null
          uds_online: number | null
          uds_outlet: number | null
          uds_semana_total: number | null
          uds_tie_activacion: number | null
          uds_tie_full: number | null
          uds_tie_rebaja: number | null
          uds_tienda: number | null
          unidades_activacion: number | null
          unidades_full: number | null
          unidades_rebaja: number | null
          unidades_sanas: number | null
          unidades_vendidas: number | null
          velocidad_meta: string | null
          ventana_completa: boolean | null
          wos: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      producto_base: {
        Row: {
          anio: number | null
          apto_curva: boolean | null
          categoria_padre: string | null
          category: string | null
          coleccion: string | null
          coleccion_confiable: boolean | null
          dias_a_primera_venta: number | null
          dias_en_venta: number | null
          dias_sin_vender: number | null
          estado_online: string | null
          estado_tallas: string | null
          estuvo_en_online: boolean | null
          estuvo_en_tienda: boolean | null
          fecha_inicio: string | null
          fecha_llegada: string | null
          genero: string | null
          genero_norm: string | null
          image_url: string | null
          integridad_tallas: number | null
          pct_activacion: number | null
          pct_onl_full: number | null
          pct_rebaja: number | null
          pct_tie_full: number | null
          pct_venta_full: number | null
          product_id: string | null
          profundidad_desc_pct: number | null
          sell_through_pct: number | null
          semanas_en_venta: number | null
          semanas_full: number | null
          semanas_online: number | null
          semanas_rebajada: number | null
          semanas_tienda: number | null
          st_online_pct: number | null
          st_tienda_pct: number | null
          stock_actual: number | null
          stock_online: number | null
          stock_outlet: number | null
          stock_tienda: number | null
          tallas_con_stock: number | null
          tallas_totales: number | null
          tiendas_con_stock: number | null
          tiendas_con_venta: number | null
          tipo: string | null
          title: string | null
          uds_onl_activacion: number | null
          uds_onl_full: number | null
          uds_onl_rebaja: number | null
          uds_online: number | null
          uds_outlet: number | null
          uds_tie_activacion: number | null
          uds_tie_full: number | null
          uds_tie_rebaja: number | null
          uds_tienda: number | null
          unidades_activacion: number | null
          unidades_full: number | null
          unidades_rebaja: number | null
          unidades_rebajada: number | null
          unidades_vendidas: number | null
          vendio_full: boolean | null
          vendio_rebajada: boolean | null
        }
        ComputedFields: never
        Relationships: []
      }
      producto_clasificacion: {
        Row: {
          anio: number | null
          base_cohorte: string | null
          categoria_padre: string | null
          category: string | null
          cobertura: string | null
          coleccion: string | null
          desempeno: string | null
          dias_en_venta: number | null
          estado_online: string | null
          estado_tallas: string | null
          estuvo_en_online: boolean | null
          estuvo_en_tienda: boolean | null
          fecha_inicio: string | null
          fuera_de_ventana: boolean | null
          genero: string | null
          genero_norm: string | null
          image_url: string | null
          indice_full: number | null
          indice_online: number | null
          indice_rebajado: number | null
          indice_tienda: number | null
          indice_total: number | null
          integridad_tallas: number | null
          med_pctfull_cohorte: number | null
          med_st_cohorte: number | null
          mix_online_cat: number | null
          mix_online_pct: number | null
          n_cohorte: number | null
          pct_activacion: number | null
          pct_onl_full: number | null
          pct_rebaja: number | null
          pct_tie_full: number | null
          pct_venta_full: number | null
          perfil_canal: string | null
          product_id: string | null
          profundidad_desc_pct: number | null
          ratio_cobertura: number | null
          ros_full: number | null
          ros_online: number | null
          ros_rebajado: number | null
          ros_tienda: number | null
          ros_total: number | null
          sell_through_pct: number | null
          semanas_en_venta: number | null
          semanas_full: number | null
          semanas_objetivo: number | null
          semanas_rebajada: number | null
          st_online_pct: number | null
          st_tienda_pct: number | null
          stock_actual: number | null
          stock_online: number | null
          stock_outlet: number | null
          stock_tienda: number | null
          tallas_con_stock: number | null
          tallas_totales: number | null
          tiendas_con_stock: number | null
          tiendas_con_venta: number | null
          tipo: string | null
          title: string | null
          uds_onl_activacion: number | null
          uds_onl_full: number | null
          uds_onl_rebaja: number | null
          uds_online: number | null
          uds_outlet: number | null
          uds_tie_activacion: number | null
          uds_tie_full: number | null
          uds_tie_rebaja: number | null
          uds_tienda: number | null
          unidades_activacion: number | null
          unidades_full: number | null
          unidades_rebaja: number | null
          unidades_rebajada: number | null
          unidades_vendidas: number | null
          vendio_full: boolean | null
          vendio_rebajada: boolean | null
          wos: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      producto_cobertura_red: {
        Row: {
          categoria_padre: string | null
          coleccion: string | null
          diagnostico: string | null
          fecha_inicio: string | null
          genero_norm: string | null
          image_url: string | null
          indice_meta: number | null
          indice_total: number | null
          pct_cobertura: number | null
          pct_cobertura_ponderada: number | null
          pct_venta_sana: number | null
          producido: number | null
          product_id: string | null
          semanas_en_venta: number | null
          stock_detenido: number | null
          stock_disponibilizado: number | null
          tiendas_con_presencia: number | null
          tiendas_elegibles: number | null
          tiendas_sin_producto: number | null
          title: string | null
          unidades_vendidas: number | null
          venta_perdida_est: number | null
          venta_por_factor_semana: number | null
          ventana_completa: boolean | null
        }
        ComputedFields: never
        Relationships: []
      }
      producto_curva_tallas: {
        Row: {
          agotada: boolean | null
          aplica_curva: boolean | null
          cargadas: number | null
          categoria_padre: string | null
          coleccion: string | null
          desvio_pts: number | null
          genero_norm: string | null
          n_prod_linea: number | null
          n_tallas_linea: number | null
          n_tallas_producto: number | null
          pct_cargado: number | null
          pct_demanda_linea: number | null
          pct_vendido: number | null
          product_id: string | null
          sell_through_talla: number | null
          stock_bodega: number | null
          stock_disp: number | null
          stock_online: number | null
          stock_tienda: number | null
          talla: string | null
          title: string | null
          total_producto: number | null
          uds_linea: number | null
          uds_sobrantes: number | null
          vend_online: number | null
          vend_tienda: number | null
          vendidas: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      producto_descuento_activacion: {
        Row: {
          desc_activacion_online_pct: number | null
          desc_activacion_pct: number | null
          desc_activacion_tienda_pct: number | null
          product_id: string | null
          uds_con_activacion: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      producto_edad: {
        Row: {
          anio: number | null
          apto_analisis: boolean | null
          category: string | null
          coleccion: string | null
          coleccion_confiable: boolean | null
          dias_hasta_primera_venta: number | null
          fecha_publicacion: string | null
          genero: string | null
          primera_venta: string | null
          product_id: string | null
          semanas_en_venta: number | null
          tipo: string | null
          title: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      producto_llegada: {
        Row: {
          dias_a_primera_venta: number | null
          dias_sin_vender: number | null
          dias_subestimados: number | null
          fecha_inicio_efectiva: string | null
          fecha_llegada: string | null
          fecha_primera_venta: string | null
          fecha_ultima_venta: string | null
          product_id: string | null
          semanas_vida_efectiva: number | null
          ya_vendio: boolean | null
        }
        ComputedFields: never
        Relationships: []
      }
      producto_rotacion: {
        Row: {
          asignado_online: number | null
          asignado_tienda: number | null
          categoria_padre: string | null
          category: string | null
          cobertura: string | null
          coleccion: string | null
          desempeno: string | null
          dias_medidos: number | null
          fecha_inicio: string | null
          genero_norm: string | null
          image_url: string | null
          indice_meta: number | null
          indice_total: number | null
          meta_st: number | null
          n_tiendas: number | null
          objetivo_dia: number | null
          objetivo_dia_online: number | null
          objetivo_dia_tienda: number | null
          objetivo_online_semana: number | null
          objetivo_tienda_semana: number | null
          pct_evacuado_120d: number | null
          pct_evacuado_total: number | null
          pct_proyectado_120d: number | null
          percentil_catalogo: number | null
          peso_online: number | null
          producido: number | null
          product_id: string | null
          ritmo_dia: number | null
          ritmo_dia_online: number | null
          ritmo_dia_tienda: number | null
          semanas_en_venta: number | null
          stock_actual: number | null
          stock_bodegas: number | null
          stock_online: number | null
          stock_tiendas: number | null
          title: string | null
          uds_120d: number | null
          uds_120d_online: number | null
          uds_120d_tienda: number | null
          uds_online: number | null
          uds_outlet: number | null
          uds_tienda: number | null
          unidades_vendidas: number | null
          velocidad_meta: string | null
          ventana_completa: boolean | null
        }
        ComputedFields: never
        Relationships: []
      }
      productos_sin_coleccion: {
        Row: {
          categoria: string | null
          fecha_publicacion: string | null
          genero: string | null
          image_url: string | null
          linea: string | null
          primera_venta: string | null
          prioridad: string | null
          product_id: string | null
          producto: string | null
          stock_bodega: number | null
          stock_disponible: number | null
          stock_total: number | null
          ultima_venta: string | null
          variantes: number | null
          vendido_90d: number | null
          vendido_total: number | null
          venta_neta: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      reporte_cumplimiento_presupuesto: {
        Row: {
          diferencia_faltante: number | null
          meta_venta: number | null
          periodo: string | null
          porc_cumplimiento: number | null
          sucursal: string | null
          venta_actual: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      resumen_inventario_linea: {
        Row: {
          linea: string | null
          uds_detenido: number | null
          uds_online: number | null
          uds_tiendas: number | null
          uds_total: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      sales_rolling: {
        Row: {
          daily_rate: number | null
          location_id: string | null
          qty_30d: number | null
          variant_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      sales_rolling_30d: {
        Row: {
          daily_rate: number | null
          location_id: string | null
          revenue_30d: number | null
          sku: string | null
          total_sold_30d: number | null
          variant_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      stock_bodega_por_producto: {
        Row: {
          bod_exportaciones: number | null
          bod_principal: number | null
          bod_reserva: number | null
          bod_tiendas: number | null
          fecha_snapshot: string | null
          product_id: string | null
          stock_detenido: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_descuentos_tiendas: {
        Row: {
          actualizado_en: string | null
          bruto_sin_iva: number | null
          cod_vendedor: string | null
          descuento_sin_iva: number | null
          fecha: string | null
          inv_tranid: string | null
          item_id: string | null
          linea_id: string | null
          motivo: string | null
          nota: string | null
          origen: string | null
          pct: number | null
          precio_lista_sin_iva: number | null
          producto: string | null
          promocion: string | null
          rango: string | null
          sku: string | null
          so_id: number | null
          so_tranid: string | null
          tienda: string | null
          unidades: number | null
          vendedor: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_despachado_sin_factura_ns: {
        Row: {
          creado: string | null
          dias: number | null
          estado_ns: string | null
          factura: string | null
          pedido: string | null
          skus: string | null
          so: string | null
          unidades: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_facturado_pedido: {
        Row: {
          cufe: string | null
          facturas_asociadas: number | null
          fecha_factura: string | null
          numero_factura: string | null
          numero_pos: string | null
          pedido: string | null
          regla: string | null
          valor_facturado: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_inv_ejec_base: {
        Row: {
          bodega: string | null
          bodega_raw: string | null
          coleccion_sku: string | null
          color: string | null
          costo: number | null
          costo_unitario: number | null
          en_traslados: boolean | null
          genero: string | null
          id: string | null
          linea_origen: string | null
          nombre: string | null
          sku: string | null
          snapshot_date: string | null
          snapshot_id: string | null
          sub_tipo: string | null
          talla: string | null
          tipo_bodega: string | null
          tipo_mapping: string | null
          unidades: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_inv_ejec_sku_dim: {
        Row: {
          coleccion_sku: string | null
          linea: string | null
          nombre: string | null
          sku: string | null
          sub_tipo: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_locations_allocation_config: {
        Row: {
          activa: boolean | null
          capacidad_maxima_unidades: number | null
          colchon_cedi_semanas: number | null
          es_cedi: boolean | null
          es_outlet: boolean | null
          location_id: string | null
          location_name: string | null
          mapeo_tipo: string | null
          mod_default: number | null
          netsuite_location_id: number | null
          netsuite_location_name: string | null
          puede_ser_destino: boolean | null
          puede_ser_origen: boolean | null
          tier: string | null
          wos_objetivo_semanas: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_nc_tienda: {
        Row: {
          factura_tranid: string | null
          fecha: string | null
          location_id: string | null
          nc_con_iva: number | null
          nc_sin_iva: number | null
          tranid: string | null
        }
        ComputedFields: never
        Insert: {
          factura_tranid?: string | null
          fecha?: string | null
          location_id?: string | null
          nc_con_iva?: never
          nc_sin_iva?: never
          tranid?: string | null
        }
        Update: {
          factura_tranid?: string | null
          fecha?: string | null
          location_id?: string | null
          nc_con_iva?: never
          nc_sin_iva?: never
          tranid?: string | null
        }
        Relationships: []
      }
      v_pedidos_online_sin_so: {
        Row: {
          creado: string | null
          descuento: number | null
          despacho: string | null
          dias: number | null
          financial_status: string | null
          items: string | null
          motivo: string | null
          motivo_detalle: string | null
          origen: string | null
          pedido: string | null
          shopify_order_id: string | null
          total: number | null
          unidades: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_pedidos_sin_so: {
        Row: {
          causa: string | null
          created_at: string | null
          fulfillment_status: string | null
          order_number: string | null
          payment_gateway: string | null
          shopify_order_id: string | null
          source_name: string | null
          total_price: number | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_producto_sku_padre: {
        Row: {
          product_id: string | null
          referencia_ns: string | null
          sku_padre: string | null
          skus_hijos: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_ubicaciones_gestion: {
        Row: {
          allocation_activa: boolean | null
          capacidad_maxima_unidades: number | null
          codigo_oracle: number | null
          colchon_cedi_semanas: number | null
          dimension_m2: number | null
          es_cedi: boolean | null
          es_outlet: boolean | null
          es_punto_venta: boolean | null
          estado_config: string | null
          location_activa: boolean | null
          location_id: string | null
          mapeo_notas: string | null
          mapeo_tipo: string | null
          mod_default: number | null
          mod_por_categoria: Json | null
          netsuite_location_name: string | null
          nombre: string | null
          params_updated_at: string | null
          puede_ser_destino: boolean | null
          puede_ser_origen: boolean | null
          tier: string | null
          tipo_tienda: string | null
          wos_objetivo_por_categoria: Json | null
          wos_objetivo_semanas: number | null
          zona: string | null
        }
        ComputedFields: never
        Relationships: []
      }
      v_usuarios_gestion: {
        Row: {
          created_at: string | null
          email: string | null
          full_name: string | null
          invited_at: string | null
          is_active: boolean | null
          last_login_at: string | null
          last_sign_in_at: string | null
          overrides_count: number | null
          role_key: string | null
          role_name: string | null
          scope_descripcion: string | null
          scope_location_ids: string[] | null
          user_id: string | null
        }
        ComputedFields: never
        Relationships: []
      }
    }
    Functions: {
      _asignado_por_producto: {
        Args: { p_location_id?: string }
        Returns: {
          product_id: string
          und_asignadas: number
          und_recibidas: number
        }[]
      }
      _calidad_activa: { Args: Record<PropertyKey, never>; Returns: boolean }
      _col_date_boundary: {
        Args: { dias: number; p_referencia?: string }
        Returns: string
      }
      _col_upper_boundary: { Args: { p_hasta?: string }; Returns: string }
      _incentivo_valor_tramo: {
        Args: { p_param: Json; p_unidades: number }
        Returns: number
      }
      _latest_valid_snapshot_date: {
        Args: { min_variants?: number }
        Returns: string
      }
      _mayorista_es_prenda: {
        Args: { p_item_id: string; p_neto: number }
        Returns: boolean
      }
      _mayorista_lineas_enriq: {
        Args: { p_desde: string; p_hasta: string; p_vendedor?: string }
        Returns: {
          coleccion: string
          coleccion_orden: number
          costo: number
          genero: string
          linea: string
          lista_sin_iva: number
          neto: number
          padre_id: string
          producto: string
          producto_id: string
          sku: string
          tranid: string
          unidades: number
          vid: string
        }[]
      }
      _mayorista_meta: {
        Args: { p_desde: string; p_hasta: string; p_vendedor: string }
        Returns: {
          meta: number
          meta_a_la_fecha: number
        }[]
      }
      _mayorista_meta_obsoleta: {
        Args: {
          p_desde: string
          p_hasta: string
          p_ident: string
          p_tipo: string
        }
        Returns: {
          meta: number
          meta_a_la_fecha: number
        }[]
      }
      _mayorista_nombre_cliente: {
        Args: { p_fallback: string; p_padre: string }
        Returns: string
      }
      _mayorista_tramo: { Args: { p_dias: number }; Returns: string }
      _reverso_destinatario: { Args: { p_user: string }; Returns: string }
      _reverso_es_garantia: { Args: { p_ticket_id: string }; Returns: boolean }
      _vendedor_clave: {
        Args: { p_ns: string; p_user: string }
        Returns: string
      }
      accionables_serie: {
        Args: { p_anio?: number; p_mes?: number }
        Returns: {
          acumulado: number
          dia: string
          entidad: string
          meta_dia: number
          venta: number
        }[]
      }
      actualizar_params_ubicacion: {
        Args: {
          p_activa?: boolean
          p_capacidad?: number
          p_colchon_cedi?: number
          p_location_id: string
          p_mod_default?: number
          p_mod_por_categoria?: Json
          p_wos_objetivo?: number
          p_wos_por_categoria?: Json
        }
        Returns: undefined
      }
      actualizar_progreso_incentivo: {
        Args: { p_incentivo_id: string }
        Returns: undefined
      }
      actualizar_ubicacion: {
        Args: {
          p_allocation_activa?: boolean
          p_capacidad_max?: number
          p_codigo_oracle?: number
          p_colchon_cedi?: number
          p_dimension_m2?: number
          p_es_cedi?: boolean
          p_es_outlet?: boolean
          p_es_punto_venta?: boolean
          p_is_active?: boolean
          p_location_id: string
          p_mapeo_notas?: string
          p_mapeo_tipo?: string
          p_mod_default?: number
          p_mod_por_categoria?: Json
          p_netsuite_name?: string
          p_nombre?: string
          p_puede_destino?: boolean
          p_puede_origen?: boolean
          p_tier?: string
          p_tipo_tienda?: string
          p_wos_objetivo?: number
          p_wos_objetivo_por_categoria?: Json
          p_zona?: string
        }
        Returns: Json
      }
      agotados_anular_traslado: { Args: { p_ext: string }; Returns: number }
      agotados_generar_traslado: {
        Args: { p_origen: number }
        Returns: {
          articulo: string
          cantidad: number
          empleado: string
          fecha: string
          id_externo: string
          id_interno_art: number
          pedidos: string
          subsidiaria: number
          ubicacion_destino: number
          ubicacion_origen: number
        }[]
      }
      aplicar_ajustes_facturacion: {
        Args: Record<PropertyKey, never>
        Returns: {
          cuadran: number
          documentos: number
          no_cuadran: number
          pedidos_marcados: number
        }[]
      }
      aplicar_conciliacion_netsuite: {
        Args: Record<PropertyKey, never>
        Returns: {
          actualizados: number
          discrepancias: number
          insertados: number
          omitidos: number
        }[]
      }
      asignar_codigo_netsuite: {
        Args: { p_location_id: string; p_netsuite_code: number }
        Returns: undefined
      }
      asistente_distribucion_curvas: {
        Args: {
          p_dias_lanzamientos?: number
          p_min_curvas?: number
          p_product_ids: string[]
          p_semanas?: number
          p_uds_talla_principal?: number
          p_umbral_talla?: number
          p_unidades_totales?: number
        }
        Returns: {
          cobertura_semanas: number
          color: string
          curvas: number
          detalle_tallas: string
          factor_color: number
          linea: string
          location_id: string
          motivo_exclusion: string
          pct_linea_en_tienda: number
          pct_venta_full: number
          product_id: string
          producto: string
          rdv_full: number
          refs_lanzadas: number
          tallas_excluidas: string
          tienda: string
          tipo_tienda: string
          uds_por_curva: number
          unidades_totales: number
        }[]
      }
      bf_live: { Args: { p_fin?: string; p_inicio?: string }; Returns: Json }
      bulk_update_payment_tokens: { Args: { records: Json }; Returns: number }
      buscar_tickets_recepcion: { Args: { p_texto: string }; Returns: Json }
      calcular_comisiones_periodo: {
        Args: { p_anio: number; p_mes: number; p_reglas?: Json; p_rol?: string }
        Returns: {
          monto_comision: number
          nombre: string
          pct_comision: number
          pct_cumplimiento: number
          presupuesto: number
          rol: string
          shopify_user_id: string
          staff_id: string
          tienda: string
          tramo_aplicado: string
          venta_facturada: number
        }[]
      }
      calcular_proyecciones_v2: {
        Args: { p_anio: number; p_corte?: string; p_mes: number }
        Returns: {
          cierre_conservador: number
          cierre_optimista: number
          cierre_probable: number
          crecimiento_probable_pct: number
          dias_mes: number
          dias_transcurridos: number
          metodo: string
          nombre: string
          pct_cumplimiento_fecha: number
          pct_cumplimiento_general: number
          presupuesto_mes: number
          tipo: string
          venta_actual: number
          venta_mes_anio_anterior: number
          zona: string
        }[]
      }
      calcular_proyecciones_y_cumplimiento: {
        Args: { p_anio: number; p_mes: number }
        Returns: {
          cierre_conservador: number
          cierre_optimista: number
          cierre_probable: number
          dias_mes: number
          dias_transcurridos: number
          nombre: string
          pct_cumplimiento_fecha: number
          pct_cumplimiento_general: number
          presupuesto_mes: number
          tipo: string
          venta_actual: number
          zona: string
        }[]
      }
      calidad_venta_entidad: {
        Args: { p_anio?: number; p_mes?: number }
        Returns: {
          desc_promedio_promo: number
          nombre: string
          pct_full: number
          pct_promo: number
          pct_rebaja: number
          uds: number
          venta_full: number
        }[]
      }
      canal_desde_source: {
        Args: { p_origen: string; p_source: string }
        Returns: string
      }
      casos_cambios_garantias: {
        Args: { p_desde?: string; p_hasta?: string }
        Returns: Json
      }
      catalogo_carrito_guardar: {
        Args: { p_items: Json; p_slug: string; p_token: string }
        Returns: undefined
      }
      catalogo_compartir: {
        Args: {
          p_product_ids: string[]
          p_stock_origen?: string
          p_titulo: string
          p_whatsapp?: string
        }
        Returns: Json
      }
      catalogo_destinatario_abrir: {
        Args: { p_slug: string; p_token: string }
        Returns: Json
      }
      catalogo_destinatario_crear: {
        Args: { p_celular: string; p_nombre?: string; p_slug: string }
        Returns: Json
      }
      catalogo_filtros: { Args: Record<PropertyKey, never>; Returns: Json }
      catalogo_norm_cat: {
        Args: { cat: string; padre: string }
        Returns: string
      }
      catalogo_norm_color: { Args: { t: string }; Returns: string }
      catalogo_pedido_estado: {
        Args: { p_estado: string; p_id: number; p_notas?: string }
        Returns: undefined
      }
      catalogo_pedido_registrar: {
        Args: {
          p_celular: string
          p_email: string
          p_items: Json
          p_nombre: string
          p_slug: string
          p_token?: string
        }
        Returns: Json
      }
      catalogo_productos: {
        Args: {
          p_busqueda?: string
          p_categorias?: string[]
          p_colecciones?: string[]
          p_colores?: string[]
          p_generos?: string[]
          p_incluir_agotados?: boolean
          p_limite?: number
          p_offset?: number
          p_orden?: string
          p_precio_max?: number
          p_precio_min?: number
          p_solo_confirmar?: boolean
          p_solo_rebajados?: boolean
          p_tallas?: string[]
          p_vista?: string
        }
        Returns: Json
      }
      catalogo_publico: { Args: { p_slug: string }; Returns: Json }
      catalogo_publico_clic: { Args: { p_slug: string }; Returns: undefined }
      catalogo_showroom_filtros: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      catalogo_showroom_productos: {
        Args: {
          p_busqueda?: string
          p_categorias?: string[]
          p_colecciones?: string[]
          p_colores?: string[]
          p_generos?: string[]
          p_limite?: number
          p_offset?: number
          p_orden?: string
          p_precio_max?: number
          p_precio_min?: number
          p_solo_rebajados?: boolean
          p_tallas?: string[]
        }
        Returns: Json
      }
      catalogo_tiendas: {
        Args: {
          p_busqueda?: string
          p_categorias?: string[]
          p_ciudades?: string[]
          p_generos?: string[]
          p_limite?: number
          p_offset?: number
          p_tallas?: string[]
        }
        Returns: Json
      }
      categorias_disponibles: {
        Args: { p_dias?: number }
        Returns: {
          categoria: string
          categoria_padre: string
          productos: number
          tiene_venta: boolean
          uds_periodo: number
        }[]
      }
      causa_sin_orden_venta: {
        Args: { p_pedidos: string[] }
        Returns: {
          causa: string
          detalle: string
          pedido: string
        }[]
      }
      chequeo_integridad_diario: {
        Args: { p_dias?: number }
        Returns: {
          chequeo: string
          detalle: string
          severidad: string
          valor: number
        }[]
      }
      conciliar_shopify_real: {
        Args: { p_location?: string }
        Returns: {
          diferencia: number
          netsuite: number
          product_id: string
          producto: string
          shopify_comprometido: number
          shopify_on_hand: number
          sku: string
          variant_id: string
        }[]
      }
      conciliar_shopify_v2: {
        Args: { p_location?: string; p_margen_min?: number }
        Returns: {
          ajuste: number
          detalle: string
          estado: string
          ns_disponible: number
          on_hand_objetivo: number
          product_id: string
          producto: string
          shopify_comprometido: number
          shopify_on_hand: number
          sku: string
          uds_descontadas_ns: number
          uds_sin_descontar_ns: number
          variant_id: string
        }[]
      }
      corte_datos_facturacion: {
        Args: Record<PropertyKey, never>
        Returns: {
          ultima_carga_archivo: string
          ultima_factura: string
          ultima_sync_netsuite: string
          ultima_venta: string
        }[]
      }
      crear_entrega: {
        Args: { p_notas?: string; p_productos: string[] }
        Returns: Json
      }
      crear_ubicacion_completa: {
        Args: {
          p_capacidad?: number
          p_es_punto_venta?: boolean
          p_location_id: string
          p_netsuite_code?: number
          p_netsuite_name?: string
          p_nombre: string
          p_tipo_tienda: string
          p_zona?: string
        }
        Returns: string
      }
      crecimiento_mom: {
        Args: { p_anio?: number; p_mes?: number }
        Returns: {
          nombre: string
          var_pct: number
          venta_actual: number
          venta_mes_anterior: number
        }[]
      }
      crisis_room_entidades: {
        Args: Record<PropertyKey, never>
        Returns: {
          ciudad: string
          clave: string
          nombre: string
          tipo: string
          zona: string
        }[]
      }
      crisis_room_palancas: {
        Args: { p_clave: string; p_fecha?: string; p_umbral?: number }
        Returns: {
          dias: number
          entidad: string
          lectura: string
          palanca_principal: string
          ticket: number
          ticket_grupo: number
          ticket_umbral: number
          tiendas_en_grupo: number
          tipo_tienda: string
          transacciones: number
          tx_dia: number
          tx_dia_grupo: number
          tx_dia_umbral: number
          upt: number
          upt_grupo: number
          upt_umbral: number
          valor_ticket: number
          valor_trafico: number
          valor_upt: number
        }[]
      }
      crisis_room_productos: {
        Args: { p_clave: string; p_limite?: number }
        Returns: {
          accion: string
          donde_hay: string
          image_url: string
          linea: string
          potencial_semanal: number
          producto: string
          ritmo_red: number
          stock_bodega: number
          stock_local: number
          stock_otras_tiendas: number
          tiendas_vendiendo: number
        }[]
      }
      crisis_room_tienda: {
        Args: { p_clave: string; p_fecha?: string }
        Returns: {
          base_comparacion: string
          brecha_fecha: number
          cierre_probable: number
          ciudad: string
          dias_mes: number
          dias_restantes: number
          dias_transcurridos: number
          entidad: string
          falta_para_meta: number
          gap_por_ticket: number
          gap_por_trafico: number
          gap_por_upt: number
          pct_cierre: number
          pct_cumpl: number
          pct_descuento: number
          presupuesto_fecha: number
          presupuesto_mes: number
          ritmo_actual_dia: number
          ritmo_necesario_dia: number
          salto_requerido_pct: number
          tendencia_7d: number
          ticket: number
          ticket_red: number
          tipo: string
          transacciones: number
          tx_dia: number
          tx_dia_red: number
          unidades: number
          upt: number
          upt_red: number
          var_ano_anterior: number
          venta_ano_anterior: number
          venta_mtd: number
          zona: string
        }[]
      }
      crm_activacion_crear: { Args: { p_nombre: string }; Returns: Json }
      crm_anular_envio: { Args: { p_id: number }; Returns: Json }
      crm_biblioteca: {
        Args: { p_activacion_id?: number; p_mes?: string }
        Returns: Json
      }
      crm_calcular_segmentos: {
        Args: { p_corte?: string; p_solo_historial?: boolean }
        Returns: Json
      }
      crm_cargar_pedidos_netsuite: { Args: { p_desde?: string }; Returns: Json }
      crm_catalogo_tienda: { Args: { p_location: string }; Returns: Json }
      crm_clientes_segmento: {
        Args: {
          p_buscar?: string
          p_ciclo?: string
          p_limite?: number
          p_offset?: number
          p_revisar?: boolean
          p_segmento?: string
        }
        Returns: Json
      }
      crm_entidades_sin_puente: {
        Args: Record<PropertyKey, never>
        Returns: {
          entity_id: string
        }[]
      }
      crm_enviados: {
        Args: { p_limite?: number; p_location: string }
        Returns: Json
      }
      crm_freno: { Args: { p_location: string }; Returns: Json }
      crm_pieza_registrar: {
        Args: {
          p_activacion_id: number
          p_bytes: number
          p_descripcion?: string
          p_mime: string
          p_storage_path: string
        }
        Returns: Json
      }
      crm_puede_subir_piezas: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      crm_recalcular: { Args: Record<PropertyKey, never>; Returns: Json }
      crm_registrar_envio: {
        Args: {
          p_asesora_nombre?: string
          p_bono: number
          p_celular: string
          p_celular_prueba?: string
          p_compra_minima: number
          p_enfoque: string
          p_instruccion?: string
          p_location: string
          p_mensaje: string
          p_pieza_id?: string
          p_prueba?: boolean
          p_slug: string
          p_token: string
        }
        Returns: Json
      }
      crm_rol_ok: { Args: Record<PropertyKey, never>; Returns: boolean }
      crm_segmento: {
        Args: { p_limite?: number; p_location: string }
        Returns: Json
      }
      crm_tablero_segmentos: { Args: { p_mes?: string }; Returns: Json }
      crm_tienda_ok: { Args: { p_location: string }; Returns: boolean }
      cron_snapshot_netsuite: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      cruzar_addi_con_shopify: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      desmarcar_pedido_ajustado: {
        Args: { p_pedido: string }
        Returns: undefined
      }
      diferencia_facturacion_pedidos: {
        Args: { p_pedidos: string[] }
        Returns: {
          diferencia: number
          facturado_con_iva: number
          pedido: string
          total_pedido: number
        }[]
      }
      encadenar_shopify_inventario: { Args: { p: Json }; Returns: number }
      entrega_detalle: { Args: { p_entrega_id: number }; Returns: Json }
      entregas_pendientes: { Args: Record<PropertyKey, never>; Returns: Json }
      equipo_tienda: {
        Args: { p_clave: string; p_fecha?: string }
        Returns: {
          desempeno: string
          dias_con_venta: number
          palanca_a_trabajar: string
          participacion_venta: number
          pct_descuento: number
          rol: string
          shopify_user_id: string
          ticket: number
          ticket_tienda: number
          transacciones: number
          unidades: number
          upt: number
          upt_tienda: number
          var_ticket_pct: number
          var_upt_pct: number
          vendedor: string
          venta: number
        }[]
      }
      estado_lectura_shopify: {
        Args: Record<PropertyKey, never>
        Returns: {
          estado: string
          filas: number
          iniciado: string
          netsuite_aplicado: string
          paginas: number
          snapshot_netsuite: string
          terminado: string
        }[]
      }
      estrategia_aplicar: {
        Args: {
          p_clave: string
          p_codigo: string
          p_nota?: string
          p_por?: string
        }
        Returns: string
      }
      estrategias_seguimiento: {
        Args: { p_anio?: number; p_mes?: number }
        Returns: {
          aplicada_at: string
          avance: number
          codigo: string
          dias_desde: number
          entidad: string
          estado: string
          estrategia: string
          horizonte_dias: number
          id: string
          palanca: string
          ritmo_al_aplicar: number
          ritmo_hoy: number
          var_ritmo_pct: number
          venta_al_aplicar: number
          venta_hoy: number
          ya_deberia_verse: boolean
        }[]
      }
      estrategias_sugeridas: {
        Args: { p_clave: string; p_fecha?: string }
        Returns: {
          acciones: string[]
          codigo: string
          descripcion: string
          esfuerzo: string
          horizonte_dias: number
          motivo: string
          nombre: string
          palanca: string
          relevancia: number
          responsable: string
          riesgo_margen: number
        }[]
      }
      evento_venta_activar: {
        Args: { p_activo: boolean; p_id: number }
        Returns: undefined
      }
      evento_venta_guardar: {
        Args: {
          p_fin: string
          p_hito?: number
          p_id: number
          p_inicio: string
          p_meta?: number
          p_nombre: string
          p_sonido?: boolean
        }
        Returns: number
      }
      facturas_sin_referencia: {
        Args: { p_desde: string }
        Returns: {
          numero_factura: string
        }[]
      }
      fe_doc_valido: { Args: { p: string }; Returns: string }
      fecha_bogota: { Args: { p_offset_dias?: number }; Returns: string }
      generar_archivo_shopify_inventario: {
        Args: Record<PropertyKey, never>
        Returns: {
          disponible_netsuite: number
          disponible_shopify_antes: number
          producto: string
          sku: string
          ubicacion_shopify: string
          variant_id: string
        }[]
      }
      generar_archivo_shopify_inventario_v2: {
        Args: Record<PropertyKey, never>
        Returns: {
          comprometido_online: number
          disponible_final: number
          disponible_netsuite: number
          disponible_shopify_antes: number
          product_id: string
          producto: string
          sku: string
          ubicacion_shopify: string
          variant_id: string
        }[]
      }
      generar_archivo_shopify_inventario_v3: {
        Args: Record<PropertyKey, never>
        Returns: {
          existencias_antes: number
          existencias_netsuite: number
          product_id: string
          producto: string
          sku: string
          ubicacion_shopify: string
          variant_id: string
        }[]
      }
      generar_export_netsuite: {
        Args: {
          p_empleado: string
          p_fecha: string
          p_id_externo: string
          p_lineas: Json
          p_subsidiaria?: number
        }
        Returns: {
          cantidad: number
          empleado: string
          fecha: string
          id_externo: string
          id_interno_art: number
          sku: string
          subsidiaria: number
          ubicacion_destino: number
          ubicacion_origen: number
          warning: string
        }[]
      }
      generar_snapshot_desde_netsuite: {
        Args: { p_forzar?: boolean }
        Returns: {
          fecha: string
          filas_borradas: number
          filas_escritas: number
          ubicaciones: number
          unidades: number
        }[]
      }
      gestion_comercial: {
        Args: { p_anio?: number; p_mes?: number }
        Returns: {
          accionable: string
          avance_desde_marca: number
          brecha: number
          cierre_probable: number
          clave: string
          crecimiento_yoy: number
          dias_mes: number
          dias_restantes: number
          dias_transcurridos: number
          esfuerzo_requerido: number
          marcada: boolean
          marcada_at: string
          nombre: string
          pct_cierre: number
          pct_cumpl: number
          pct_descuento: number
          presupuesto: number
          presupuesto_fecha: number
          ritmo_actual_dia: number
          ritmo_necesario_dia: number
          tendencia_7d: number
          ticket: number
          ticket_red: number
          tier: string
          tipo: string
          transacciones: number
          unidades: number
          upt: number
          upt_red: number
          venta_al_marcar: number
          venta_mtd: number
          zona: string
        }[]
      }
      gestion_comercial_marcar: {
        Args: { p_marcar?: boolean; p_nombre: string; p_nota?: string }
        Returns: boolean
      }
      get_addi_conciliacion_kpis: {
        Args: {
          p_canal?: string
          p_discrepancia?: string
          p_estado?: string
          p_mes: string
          p_tipo?: string
        }
        Returns: {
          con_discrepancia: number
          conciliadas: number
          monto_discrepancia: number
          sin_cruce: number
          sin_factura_ns: number
          total: number
        }[]
      }
      get_alertas_comerciales: {
        Args: { p_anio: number; p_mes: number }
        Returns: {
          es_digital: boolean
          nombre: string
          pct_descuento: number
          pct_proyeccion: number
          pct_recompra: number
          presupuesto: number
          tendencia_transacciones: number
          ticket_promedio_local: number
          ticket_promedio_nacional: number
          tipo: string
          upt_local: number
          upt_nacional: number
          venta_mtd: number
        }[]
      }
      get_baja_rotacion: {
        Args: {
          p_incluir_no_distribuidos?: boolean
          p_incluir_rebajas?: boolean
          p_location_id?: string
          p_sell_through_max?: number
          p_semanas_minimas?: number
        }
        Returns: {
          accion: string
          adu: number
          category: string
          cobertura_curva: number
          collection_season: string
          color: string
          descuento_actual: number
          descuento_sugerido: number
          dias_en_tienda: number
          es_rebaja: boolean
          fecha_llegada_tienda: string
          fue_distribuido: boolean
          inventario_inicial: number
          nivel: string
          precio_actual: number
          precio_original: number
          primera_venta: string
          product_id: string
          sell_through: number
          semanas_en_tienda: number
          stock_actual: number
          stock_bodega: number
          stock_digital: number
          stock_outlets: number
          stock_tiendas_linea: number
          tallas_con_stock: number
          tallas_disponibles: Json
          tallas_totales: number
          titulo: string
          ubicacion_dominante: string
          unidades_vendidas: number
          velocidad_8sem: number
          velocidad_semanal: number
          wos_actual: number
        }[]
      }
      get_baja_rotacion_skus: {
        Args: {
          p_incluir_no_distribuidos?: boolean
          p_incluir_rebajas?: boolean
          p_location_id?: string
          p_sell_through_max?: number
          p_semanas_minimas?: number
        }
        Returns: {
          accion: string
          category: string
          collection_season: string
          color: string
          descuento_actual: number
          descuento_sugerido: number
          dias_en_tienda: number
          es_rebaja: boolean
          nivel: string
          pct_del_stock_producto: number
          precio_actual: number
          product_id: string
          sell_through_talla: number
          semanas_en_tienda: number
          sku: string
          stock_bodega: number
          stock_digital: number
          stock_linea: number
          stock_outlet: number
          stock_talla: number
          talla: string
          titulo: string
          unidades_vendidas_talla: number
          variant_id: string
        }[]
      }
      get_centro_accion_comercial: {
        Args: { p_anio: number; p_mes: number }
        Returns: {
          crecimiento_mom: number
          crecimiento_yoy: number
          es_digital: boolean
          esfuerzo_requerido: number
          nombre: string
          pct_descuento: number
          presupuesto: number
          proyeccion_conservadora: number
          stamp_variacion: number
          stamped_at: string
          ticket_promedio: number
          tiene_stamp: boolean
          tipo: string
          tipo_tienda: string
          upt: number
          venta_mtd: number
        }[]
      }
      get_curva_tallas: {
        Args: { p_canal?: string; p_crecimiento?: number; p_trimestre: number }
        Returns: {
          categoria: string
          familia_color: string
          pct_talla_en_color: number
          proyeccion_2027: number
          talla: string
          unidades_2025: number
          unidades_2026: number
        }[]
      }
      get_proyeccion_demanda: {
        Args: { p_canal?: string; p_crecimiento?: number; p_trimestre: number }
        Returns: {
          categoria: string
          coleccion_proyectada: string
          familia_color: string
          pct_categoria: number
          pct_color_en_categoria: number
          pct_full_price: number
          precio_promedio: number
          promedio_ponderado: number
          proyeccion_2027: number
          unidades_2025: number
          unidades_2026: number
          unidades_full_price: number
          unidades_promo: number
          venta_full_price: number
          venta_promo: number
          venta_proyectada: number
        }[]
      }
      get_user_permissions: {
        Args: { p_user_id?: string }
        Returns: {
          action_key: string
          granted: boolean
          module_key: string
          source: string
        }[]
      }
      get_user_scope: { Args: { p_user_id?: string }; Returns: string[] }
      incentivo_detalle: {
        Args: {
          p_incentivo_id: string
          p_location_id?: string
          p_vendedor_id?: string
        }
        Returns: {
          categoria: string
          cuenta: boolean
          descuento: number
          fecha: string
          monto: number
          pedido: string
          precio: number
          producto: string
          sku: string
          tienda: string
          tipo_venta: string
          unidades: number
          vendedor: string
          venta_neta: number
        }[]
      }
      lineas_tienda: {
        Args: { p_clave: string; p_dias?: number }
        Returns: {
          candidata_estancada: boolean
          cobertura_semanas: number
          estado: string
          linea: string
          participacion: number
          productos_en_stock: number
          sin_ventas: boolean
          stock_tienda: number
          uds_por_semana: number
          unidades: number
          venta: number
        }[]
      }
      listar_entregas: { Args: { p_estado?: string }; Returns: Json }
      listar_personal_shoppers: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          nombre: string
          user_id: string
        }[]
      }
      listar_responsables_cambios: {
        Args: Record<PropertyKey, never>
        Returns: {
          email: string
          nombre: string
          rol: string
          user_id: string
        }[]
      }
      marcar_clave_cambiada: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      marcar_pedido_ajustado: {
        Args: { p_nota?: string; p_pedido: string; p_tranid: string }
        Returns: undefined
      }
      marcar_reembolsos_online: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      mayorista_ordenes_resolver_padres: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      mayorista_resolver_padres: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      mejor_dia_semana: {
        Args: { p_clave: string; p_dias?: number }
        Returns: {
          dia_semana: string
          dow: number
          es_mejor: boolean
          transacciones: number
          venta: number
          venta_promedio_dia: number
        }[]
      }
      motivo_grupo_reverso: { Args: { p_motivo: string }; Returns: string }
      motivo_nota_descuento: { Args: { p_nota: string }; Returns: string }
      normalizar_lote_nombres: {
        Args: { p_nombres: string[] }
        Returns: string[]
      }
      normalizar_nombre: { Args: { p_nombre: string }; Returns: string }
      normalizar_texto_geo: { Args: { p: string }; Returns: string }
      obtener_siguiente_consecutivo: {
        Args: { p_origen_netsuite_id: number }
        Returns: number
      }
      philip_esquema: {
        Args: { p_filtro?: string; p_tabla?: string }
        Returns: Json
      }
      philip_sql: { Args: { p_sql: string }; Returns: Json }
      philip_venta_diaria: {
        Args: { p_desde: string; p_hasta: string }
        Returns: {
          fecha: string
          nombre: string
          pedidos: number
          tipo: string
          unidades: number
          venta_neta: number
          zona: string
        }[]
      }
      precio_lote_aprobar: {
        Args: { p_lote: number }
        Returns: {
          excluidas: number
          productos: number
          variantes: number
        }[]
      }
      precio_lote_archivo_netsuite: {
        Args: { p_lote: number }
        Returns: {
          b_precio_shopify: number
          internal_id: string
          parque93_precio_sin_iva: number
          website_precio_sin_iva: number
        }[]
      }
      precio_lote_cancelar: { Args: { p_lote: number }; Returns: undefined }
      precio_lote_crear: {
        Args: {
          p_accion: string
          p_etiqueta_poner?: string
          p_etiqueta_quitar?: string
          p_nombre: string
          p_permitir_subir?: boolean
          p_piso_margen?: number
          p_product_ids: string[]
          p_valor?: number
        }
        Returns: number
      }
      precio_lote_crear_obsoleta: {
        Args: {
          p_accion: string
          p_nombre: string
          p_piso_margen?: number
          p_product_ids: string[]
          p_valor?: number
        }
        Returns: number
      }
      precio_lote_crear_v1_obsoleta: {
        Args: {
          p_accion: string
          p_etiqueta_poner?: string
          p_etiqueta_quitar?: string
          p_nombre: string
          p_piso_margen?: number
          p_product_ids: string[]
          p_valor?: number
        }
        Returns: number
      }
      precio_lote_revertir: { Args: { p_lote: number }; Returns: number }
      precios_monitor: {
        Args: {
          p_buscar?: string
          p_coleccion?: string[]
          p_estado?: string
          p_etiqueta?: string
          p_genero?: string[]
          p_piso_margen?: number
          p_stock_min?: number
          p_sugerencia?: string
          p_tipo?: string[]
          p_vida_max_sem?: number
          p_vida_min_entrar?: number
          p_vida_min_sem?: number
          p_wos_max?: number
        }
        Returns: {
          alertas: string[]
          coleccion: string
          costo: number
          dcto_actual: number
          dcto_sugerido: number
          efecto: string
          etiqueta_ht: string
          etiquetas: string[]
          genero: string
          inicio_rebaja: string
          margen_actual: number
          margen_sugerido: number
          precio_actual: number
          precio_lista: number
          precio_sugerido: number
          precio_uniforme: boolean
          product_id: string
          producto: string
          rdv_antes: number
          rdv_desde: number
          rdv_semana: number
          semanas_vida: number
          stock_guayabal: number
          sugerencia: string
          tallas: number
          tipo: string
          venta_28d: number
          venta_7d: number
          wos: number
        }[]
      }
      preview_conciliacion_netsuite: {
        Args: Record<PropertyKey, never>
        Returns: {
          combinaciones: number
          tipo: string
          uds_netsuite: number
          uds_shopify: number
        }[]
      }
      producto_sku_padre: { Args: { p_product_id: string }; Returns: string }
      productos_combinar: {
        Args: { p_clave: string; p_limite?: number }
        Returns: {
          accion: string
          combina_con: string
          de_cada_10: number
          frase: string
          fuerza: string
          image_url: string
          imagen_combina: string
          linea: string
          producto: string
          stock_local: number
          stock_red: number
          veces_juntos: number
        }[]
      }
      proyeccion_pagos_addi: {
        Args: { p_fecha_desde: string; p_fecha_hasta: string }
        Returns: {
          esta_recibido: boolean
          fecha_pago_estimada: string
          monto_bruto: number
          monto_neto_estimado: number
          recibido_real: number
          tarifas_estimadas: number
          tipo_venta: string
          transacciones: number
        }[]
      }
      reasignar_recepcion: {
        Args: { p_asignar_a: string; p_ticket_id: string }
        Returns: Json
      }
      recibir_entrega: {
        Args: { p_entrega_id: number; p_items: Json; p_notas?: string }
        Returns: Json
      }
      recibir_paquete: {
        Args: {
          p_asignar_a?: string
          p_codigo: string
          p_forzar?: boolean
          p_guia_real?: string
        }
        Returns: Json
      }
      refresh_producto_clasificacion: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      registrar_trafico: {
        Args: { p_location_id: string; p_registros: Json; p_token: string }
        Returns: number
      }
      registro_garantias: {
        Args: { p_desde?: string; p_hasta?: string }
        Returns: {
          cantidad: number
          causa: string
          cliente: string
          codigo: string
          estado_calidad: string
          estado_garantia: string
          fecha_aprobacion: string
          fecha_recepcion: string
          fecha_solucion: string
          nota_credito: string
          observaciones: string
          pedido: string
          pedido_final: string
          responsable_calidad: string
          responsable_ps: string
          sku: string
        }[]
      }
      reporte_addi_conciliacion: {
        Args: { p_desde: string; p_hasta: string }
        Returns: {
          addi_id: string
          canal: string
          email_vendedor: string
          estado: string
          estado_final: string
          fecha_creacion: string
          fecha_pedido: string
          id_orden: string
          location_id: string
          monto: number
          monto_shopify: number
          nombre_tienda: string
          ns_base: number
          ns_discrepancia: number
          ns_factura: string
          ns_tipo_discrepancia: string
          ns_valor: number
          order_number: string
          payment_token: string
          shopify_order_id: string
          source_name: string
          tipo_de_venta: string
          user_id: string
        }[]
      }
      reporte_analisis_linea_coleccion: {
        Args: {
          p_canal?: string
          p_coleccion?: string
          p_dias?: number
          p_genero?: string
          p_linea?: string
          p_lineas?: string[]
        }
        Returns: {
          coleccion: string
          dias_desde_conciliacion: number
          estado_salud: string
          fecha_bodega: string
          fecha_stock: string
          foto: string
          genero: string
          linea: string
          nivel: string
          pct_descuento_prom: number
          pct_evac_0_90: number
          pct_evac_120_150: number
          pct_evac_150: number
          pct_evac_90_120: number
          precio_promedio: number
          producido: number
          producto: string
          producto_id: string
          productos_maduros: number
          productos_total: number
          pvp_max: number
          pvp_mediana: number
          pvp_min: number
          rdv_semanal: number
          sell_through_pct: number
          stock_bodega: number
          stock_online: number
          stock_tiendas: number
          stock_total: number
          uds_evac_0_90: number
          uds_evac_120_150: number
          uds_evac_90_120: number
          und_full: number
          und_hombre: number
          und_mujer: number
          und_online: number
          und_outlet: number
          und_promo: number
          und_rebajas: number
          und_sin_genero: number
          und_tiendas: number
          und_unisex: number
          und_vendidas: number
          wos: number
        }[]
      }
      reporte_asignacion_brecha: {
        Args: {
          p_coleccion?: string
          p_dimension?: string
          p_location_id?: string
          p_minimo?: number
        }
        Returns: {
          brecha: number
          dimension: string
          pct_brecha: number
          refs_agotadas: number
          refs_evaluadas: number
          refs_sanas: number
          refs_sobradas: number
          sell_through: number
          uds_asignadas: number
          uds_en_piso: number
          uds_exceso: number
          uds_faltante: number
          uds_vendidas: number
          valor: string
          veredicto: string
        }[]
      }
      reporte_asignacion_curva: {
        Args: { p_coleccion: string; p_linea?: string; p_location_id: string }
        Returns: {
          linea: string
          orden: number
          sell_through: number
          talla: string
          uds_asignadas: number
          uds_en_piso: number
          uds_vendidas: number
          veredicto: string
        }[]
      }
      reporte_asignacion_lineas: {
        Args: { p_coleccion: string; p_limite?: number; p_location_id: string }
        Returns: {
          drops: number
          linea: string
          referencias: number
          sell_through: number
          uds_a_outlet: number
          uds_asignadas: number
          uds_en_piso: number
          uds_por_referencia: number
          uds_vendidas: number
        }[]
      }
      reporte_asignacion_resumen: {
        Args: { p_coleccion?: string }
        Returns: {
          brecha: number
          colecciones: number
          hombre_asig: number
          hombre_st: number
          hombre_vend: number
          lineas_asignadas: number
          lineas_universo: number
          location_id: string
          mejor_coleccion: string
          mejor_st: number
          mujer_asig: number
          mujer_st: number
          mujer_vend: number
          pct_brecha: number
          pct_full: number
          pct_promo: number
          pct_rebaja: number
          pct_refs: number
          peor_coleccion: string
          peor_st: number
          rdv_semanal: number
          refs_agotadas: number
          refs_asignadas: number
          refs_evaluadas: number
          refs_sanas: number
          refs_sobradas: number
          refs_universo: number
          sell_through: number
          tienda: string
          tipo_tienda: string
          uds_asignadas: number
          uds_en_piso: number
          uds_exceso: number
          uds_faltante: number
          uds_fuera_ventana: number
          uds_full: number
          uds_por_referencia: number
          uds_promo: number
          uds_rebaja: number
          uds_vendidas: number
          unisex_asig: number
          unisex_st: number
          unisex_vend: number
          veredicto_brecha: string
          zona: string
        }[]
      }
      reporte_asignacion_tienda: {
        Args: { p_coleccion: string; p_location_id?: string }
        Returns: {
          drops: number
          lineas_asignadas: number
          lineas_coleccion: number
          location_id: string
          pct_a_outlet: number
          pct_en_piso: number
          pct_refs: number
          pct_skus: number
          pct_vendido: number
          primer_drop: string
          refs_asignadas: number
          refs_coleccion: number
          skus_asignados: number
          skus_coleccion: number
          tienda: string
          tipo_tienda: string
          uds_a_otra_tienda: number
          uds_a_outlet: number
          uds_asignadas: number
          uds_en_piso: number
          uds_por_referencia: number
          uds_vendidas: number
          ultimo_drop: string
        }[]
      }
      reporte_baja_rotacion_outlet: {
        Args: {
          p_sell_through_umbral?: number
          p_snapshot_id?: string
          p_ventana_semanas?: number
          p_wos_umbral?: number
        }
        Returns: {
          r_accion_sugerida: string
          r_color: string
          r_destino_sugerido_id: string
          r_destino_sugerido_nombre: string
          r_justificacion: string
          r_linea: string
          r_location_id: string
          r_location_nombre: string
          r_nombre: string
          r_ritmo_ajustado: number
          r_sell_through: number
          r_sku: string
          r_stock_actual: number
          r_talla: string
          r_unidades_a_mover: number
          r_ventas_ventana: number
          r_wos_actual: number
        }[]
      }
      reporte_calidad_venta_coleccion: {
        Args: { p_agrupar_por?: string; p_canal?: string; p_coleccion?: string }
        Returns: {
          cerrada_120: number
          cerrada_150: number
          cerrada_90: number
          grupo: string
          pct_120: number
          pct_150: number
          pct_90: number
          pct_total: number
          producido: number
          productos: number
          vendido_120: number
          vendido_150: number
          vendido_90: number
          vendido_total: number
        }[]
      }
      reporte_cambios_garantias: {
        Args: { p_categoria?: string; p_desde?: string; p_hasta?: string }
        Returns: Json
      }
      reporte_cierre_coleccion_categoria_coleccion: {
        Args: {
          p_canal?: string
          p_coleccion?: string
          p_genero?: string
          p_location_id?: string
          p_zona?: string
        }
        Returns: {
          categoria: string
          coleccion: string
          unidades: number
        }[]
      }
      reporte_cierre_coleccion_curva_tallas: {
        Args: {
          p_canal?: string
          p_categoria?: string
          p_coleccion?: string
          p_genero?: string
          p_location_id?: string
          p_zona?: string
        }
        Returns: {
          stock_disponible: number
          talla: string
          und_vendidas: number
        }[]
      }
      reporte_cierre_coleccion_kpis: {
        Args: {
          p_canal?: string
          p_coleccion?: string
          p_genero?: string
          p_location_id?: string
          p_zona?: string
        }
        Returns: {
          calidad_venta_pct: number
          ingreso_total: number
          sell_through_pct: number
          stock_remanente: number
        }[]
      }
      reporte_cierre_coleccion_pareto_categoria: {
        Args: {
          p_canal?: string
          p_coleccion?: string
          p_genero?: string
          p_location_id?: string
          p_zona?: string
        }
        Returns: {
          categoria: string
          pct_participacion: number
          unidades: number
        }[]
      }
      reporte_cierre_coleccion_remanentes: {
        Args: {
          p_canal?: string
          p_coleccion?: string
          p_genero?: string
          p_limite?: number
          p_location_id?: string
          p_zona?: string
        }
        Returns: {
          categoria: string
          foto: string
          genero: string
          precio_prom_venta: number
          producto: string
          sell_through_pct: number
          sku: string
          stock_actual: number
          und_vendidas: number
        }[]
      }
      reporte_cierre_coleccion_top_colores: {
        Args: {
          p_canal?: string
          p_categoria?: string
          p_coleccion?: string
          p_genero?: string
          p_location_id?: string
          p_zona?: string
        }
        Returns: {
          color: string
          color_name: string
          unidades: number
        }[]
      }
      reporte_cierre_coleccion_treemap_colores: {
        Args: {
          dias_atras?: number
          p_canal?: string
          p_categoria?: string
          p_coleccion?: string
          p_genero?: string
          p_location_id?: string
          p_zona?: string
        }
        Returns: {
          color: string
          color_name: string
          pct_inventario: number
          pct_venta: number
          stock_disponible: number
          und_vendidas: number
        }[]
      }
      reporte_cierre_coleccion_ventas_coleccion: {
        Args: {
          p_canal?: string
          p_coleccion?: string
          p_genero?: string
          p_location_id?: string
          p_zona?: string
        }
        Returns: {
          coleccion: string
          stock_disponible: number
          und_vendidas: number
        }[]
      }
      reporte_colecciones_con_venta: {
        Args: { dias_atras?: number; p_hasta?: string }
        Returns: {
          coleccion: string
          unidades: number
        }[]
      }
      reporte_comportamiento_linea: {
        Args: { dias_atras?: number; p_hasta?: string; p_location_id?: string }
        Returns: {
          base_st: string
          bod_exportaciones: number
          bod_principal: number
          bod_reserva: number
          bod_tiendas: number
          clasificacion: string
          cobertura_tallas_pct: number
          costo_inventario: number
          costo_venta: number
          dias_en_venta: number
          dist_mayoristas: number
          dist_online: number
          dist_standby: number
          dist_tiendas: number
          distribucion_antiguedad: Json
          distribucion_wos: Json
          distribuido: number
          estado_salud: string
          linea: string
          pct_uds_en_ventana: number
          productos: number
          productos_activos: number
          rdv_estado: string
          rdv_indice: number
          ritmo_online: number
          ritmo_pdv: number
          ritmo_semanal: number
          ritmo_tienda: number
          sell_through_pct: number
          semanas_en_venta: number
          st_120d: number
          stock_digital: number
          stock_standby: number
          stock_tiendas: number
          stock_total: number
          und_full_price: number
          und_promo: number
          und_rebajas: number
          und_vendidas: number
          und_vendidas_vida: number
          venta_neta: number
          venta_neta_con_costo: number
          wos: number
          wos_total: number
        }[]
      }
      reporte_comportamiento_producto: {
        Args: {
          dias_atras?: number
          p_hasta?: string
          p_location_id?: string
          p_sku_filter?: string
        }
        Returns: {
          base_st: string
          bod_exportaciones: number
          bod_principal: number
          bod_reserva: number
          bod_tiendas: number
          categoria: string
          clasificacion: string
          coleccion: string
          dias_en_venta: number
          dist_mayoristas: number
          dist_online: number
          dist_standby: number
          dist_tiendas: number
          distribuido: number
          estado_salud: string
          foto: string
          product_id: string
          producto: string
          rdv_estado: string
          rdv_indice: number
          ritmo_online: number
          ritmo_pdv: number
          ritmo_semanal: number
          ritmo_tienda: number
          sell_through_pct: number
          semanas_en_venta: number
          st_120d: number
          stock_digital: number
          stock_standby: number
          stock_tiendas: number
          stock_total: number
          tallas_con_stock: number
          tallas_totales: number
          tipo: string
          und_full_price: number
          und_promo: number
          und_rebajas: number
          und_vendidas: number
          und_vendidas_vida: number
          wos: number
          wos_total: number
        }[]
      }
      reporte_comportamiento_producto_json: {
        Args: {
          dias_atras?: number
          p_hasta?: string
          p_location_id?: string
          p_sku_filter?: string
        }
        Returns: Json
      }
      reporte_composicion_coleccion: {
        Args: {
          dias_atras: number
          p_canal?: string
          p_hasta?: string
          p_location_id?: string
          p_zona?: string
        }
        Returns: {
          coleccion: string
          unidades: number
          venta: number
        }[]
      }
      reporte_composicion_coleccion_linea: {
        Args: {
          dias_atras: number
          p_canal?: string
          p_hasta?: string
          p_location_id?: string
          p_zona?: string
        }
        Returns: {
          categoria: string
          coleccion: string
          unidades: number
          venta: number
        }[]
      }
      reporte_composicion_ingresos: {
        Args: {
          p_canal?: string
          p_desde?: string
          p_hasta?: string
          p_location_id?: string
          p_metodo_pago?: string
        }
        Returns: {
          r_canal: string
          r_dias_liquidacion: number
          r_location_id: string
          r_metodo_grupo: string
          r_metodo_pago: string
          r_ordenes: number
          r_tienda: string
          r_ventas_brutas: number
          r_ventas_sin_iva: number
        }[]
      }
      reporte_composicion_inventario_coleccion: {
        Args: { p_location_id?: string }
        Returns: {
          coleccion: string
          pct: number
          unidades: number
        }[]
      }
      reporte_conciliacion_addi: {
        Args: Record<PropertyKey, never>
        Returns: {
          cobertura: string
          creditos: number
          impuestos: number
          liq_sin_transaccion: number
          liq_sin_transaccion_neto: number
          liquidado_bruto: number
          liquidado_neto: number
          liquidados: number
          mes: string
          pendiente_bruto: number
          pendientes: number
          tarifas: number
          vendido: number
        }[]
      }
      reporte_conciliacion_addi_contable: {
        Args: Record<PropertyKey, never>
        Returns: {
          cruzado: boolean
          descuento_addi: number
          descuento_comercio: number
          mes_pago: string
          pedidos: number
          total_a_pagar: number
          total_cancelaciones: number
          total_impuestos: number
          total_tarifas: number
          total_ventas: number
        }[]
      }
      reporte_conciliacion_addi_pendientes: {
        Args: Record<PropertyKey, never>
        Returns: {
          dias_espera: number
          fecha: string
          id_credito: string
          monto: number
          nombre_cliente: string
          nombre_tienda: string
        }[]
      }
      reporte_conciliacion_addi_totales: {
        Args: Record<PropertyKey, never>
        Returns: {
          meses_sin_cargar: string
          no_cruzado_neto: number
          no_cruzado_pedidos: number
          primer_pago: string
          total_impuestos: number
          total_liquidado_neto: number
          total_tarifas: number
          ultimo_pago: string
        }[]
      }
      reporte_conciliacion_log: {
        Args: { p_tipo?: string }
        Returns: {
          color: string
          id: number
          location_id: string
          producto: string
          qty_netsuite: number
          qty_shopify_antes: number
          sku: string
          talla: string
          tipo: string
          ubicacion: string
        }[]
      }
      reporte_consumo_insumos_tienda: {
        Args: { p_desde?: string; p_hasta?: string }
        Returns: {
          insumo: string
          insumos_x_pedido: number
          location_id: string
          pedidos_tienda: number
          sku: string
          tienda: string
          tipo_tienda: string
          uds_producto: number
          unidades: number
        }[]
      }
      reporte_conversion_trafico: {
        Args: { dias_atras: number; p_hasta?: string; p_location_id?: string }
        Returns: {
          conversion_pct: number
          entradas: number
          fecha: string
          location_id: string
          pedidos: number
          tienda: string
        }[]
      }
      reporte_cumplimiento_anual: {
        Args: { p_anio: number }
        Returns: {
          fecha_ultima_proy: string
          fotos_disponibles: number
          mes: number
          pct_cumplimiento: number
          presupuesto: number
          proy_corte_dia10: number
          proy_corte_dia20: number
          proy_ultima: number
          venta_real: number
        }[]
      }
      reporte_cumplimiento_diario: { Args: { p_fecha?: string }; Returns: Json }
      reporte_cumplimiento_ejecutivo: {
        Args: {
          p_canal?: string
          p_desde?: string
          p_hasta?: string
          p_location_id?: string
          p_zona?: string
        }
        Returns: {
          dias_periodo: number
          diferencia: number
          meses_incluidos: string
          pct_cumplimiento: number
          presupuesto: number
          venta: number
        }[]
      }
      reporte_cumplimiento_whatsapp: {
        Args: { p_fecha?: string }
        Returns: Json
      }
      reporte_curva_evacuacion_coleccion: {
        Args: {
          p_canal?: string
          p_coleccion: string
          p_linea?: string
          p_semanas?: number
        }
        Returns: {
          dia_desde: number
          pct_acumulado: number
          producido_total: number
          productos_activos: number
          semana: number
          uds_acumuladas: number
          uds_semana: number
        }[]
      }
      reporte_curva_linea: {
        Args: {
          p_coleccion?: string
          p_genero?: string
          p_min_prod?: number
          p_semanas?: number
        }
        Returns: {
          genero: string
          linea: string
          pct_acumulado: number
          pct_semana: number
          productos: number
          sem_vida: number
          uds_prom: number
        }[]
      }
      reporte_curva_maduracion: {
        Args: Record<PropertyKey, never>
        Returns: {
          r_cohorte: string
          r_location_id: string
          r_mes_de_vida: number
          r_mes_fecha: string
          r_nombre: string
          r_ordenes: number
          r_ticket: number
          r_tipo_tienda: string
          r_ventas: number
          r_vpm: number
        }[]
      }
      reporte_curva_producto: {
        Args: { p_modo?: string; p_product_id: string }
        Returns: {
          acumulado: number
          eje: number
          pct_acumulado: number
          pct_cohorte: number
          pct_semana: number
          semana: string
          uds: number
          uds_full: number
          uds_online: number
          uds_rebajada: number
          uds_tienda: number
        }[]
      }
      reporte_curva_traslados: {
        Args: {
          dias_atras?: number
          p_destino?: string
          p_hasta?: string
          p_origen?: string
        }
        Returns: {
          color: string
          foto: string
          prioridad: number
          product_id: string
          producto: string
          ritmo_venta: number
          sku: string
          stock_destino: number
          stock_origen: number
          talla: string
          tienda_destino: string
          tienda_origen: string
          uds_sugeridas: number
        }[]
      }
      reporte_curva_traslados_v2: {
        Args: {
          p_consolidacion_wos_trigger?: number
          p_destino_filter?: string[]
          p_linea_filter?: string[]
          p_minimo_unidades_por_linea?: number
          p_minimo_ventas_sobrestock?: number
          p_snapshot_id?: string
          p_ventana_productos_activos_dias?: number
          p_ventana_semanas?: number
        }
        Returns: {
          r_color: string
          r_destino_location_id: string
          r_destino_nombre: string
          r_destino_tier: string
          r_dias_con_stock_destino: number
          r_justificacion: string
          r_lead_time_dias: number
          r_linea: string
          r_nombre: string
          r_origen_location_id: string
          r_origen_nombre: string
          r_origen_tipo: string
          r_prioridad: number
          r_ritmo_ajustado_destino: number
          r_ritmo_semanal_destino: number
          r_sku: string
          r_stock_destino: number
          r_stock_origen: number
          r_talla: string
          r_unidades_sugeridas: number
          r_wos_actual_destino: number
          r_wos_objetivo_destino: number
        }[]
      }
      reporte_demanda_insumos: {
        Args: { p_dias_cobertura?: number }
        Returns: {
          a_reponer: number
          consumo_dia: number
          demanda_periodo: number
          dias_autonomia: number
          dias_base: number
          estado: string
          insumo: string
          location_id: string
          sku: string
          stock_actual: number
          tienda: string
          tipo_tienda: string
        }[]
      }
      reporte_descuentos_tiendas: {
        Args: {
          p_desde: string
          p_hasta: string
          p_motivo?: string
          p_origen?: string
          p_tienda?: string
          p_vendedor?: string
        }
        Returns: Json
      }
      reporte_descuentos_tiendas_detalle: {
        Args: {
          p_desde: string
          p_hasta: string
          p_limite?: number
          p_motivo?: string
          p_origen?: string
          p_tienda?: string
          p_vendedor?: string
        }
        Returns: {
          cod_vendedor: string
          descuento_sin_iva: number
          fecha: string
          motivo: string
          nota: string
          orden_netsuite: string
          origen: string
          pct: number
          precio_lista_sin_iva: number
          producto: string
          promocion: string
          rango: string
          sku: string
          tienda: string
          unidades: number
          vendedor: string
        }[]
      }
      reporte_desempeño_comercial: {
        Args: { dias_atras: number; p_hasta?: string }
        Returns: {
          coleccion: string
          foto: string
          pct_contribucion: number
          perfil_ejecutivo: string
          precio_prom_venta: number
          producto: string
          sku: string
          unidades_vendidas: number
        }[]
      }
      reporte_desempeño_por_canal: {
        Args: { dias_atras?: number; p_desde?: string; p_hasta?: string }
        Returns: {
          canal: string
          canal_key: string
          total_pedidos: number
          ventas_totales: number
        }[]
      }
      reporte_desempeno_por_linea: {
        Args: {
          dias_atras: number
          p_canal?: string
          p_categoria?: string
          p_hasta?: string
          p_location_id?: string
        }
        Returns: {
          categoria: string
          estado_salud: string
          pct_participacion: number
          sell_through_pct: number
          stock_digital: number
          stock_tiendas: number
          und_digital: number
          und_full_price: number
          und_outlets: number
          und_promo: number
          und_rebajas: number
          und_tiendas: number
          und_total: number
          wos: number
        }[]
      }
      reporte_detalle_linea_tiendas: {
        Args: { dias_atras?: number; p_hasta?: string; p_linea?: string }
        Returns: {
          dias_en_tienda: number
          es_bodega: boolean
          estado_salud: string
          ingresos: number
          orden: number
          pct_full: number
          pct_promo: number
          pct_rebaja: number
          productos_con_stock: number
          productos_vendidos: number
          recibido: number
          recibido_vida: number
          ritmo_semanal: number
          semanas_en_tienda: number
          st_ventana: number
          stock_actual: number
          tienda: string
          und_vendidas: number
          und_vendidas_vida: number
          wos: number
          zona: string
        }[]
      }
      reporte_detalle_producto_tiendas: {
        Args: { dias_atras?: number; p_hasta?: string; p_product_id?: string }
        Returns: {
          base_st: string
          dias_en_tienda: number
          es_bodega: boolean
          estado_salud: string
          ingresos: number
          orden: number
          pct_full: number
          pct_promo: number
          pct_rebaja: number
          recibido: number
          ritmo_semanal: number
          semanas_en_tienda: number
          st_120d: number
          st_acum: number
          stock_actual: number
          stock_por_talla: Json
          tienda: string
          und_vendidas: number
          und_vendidas_vida: number
          wos: number
          zona: string
        }[]
      }
      reporte_detalle_skus_producto: {
        Args: {
          canal_filtro?: string
          dias_atras: number
          location_filtro?: string
          p_hasta?: string
          p_product_id: string
        }
        Returns: {
          clasificacion: string
          precio_prom_venta: number
          sell_through_pct: number
          sku: string
          stock_disponible: number
          talla: string
          unidades_vendidas: number
          wos: number
        }[]
      }
      reporte_distribucion_curva_tallas: {
        Args: { p_coleccion?: string; p_linea?: string; p_location_id?: string }
        Returns: {
          orden: number
          pct_agotada: number
          pct_de_la_venta: number
          pct_del_surtido: number
          sell_through: number
          skus: number
          skus_agotados: number
          skus_con_stock: number
          st_vs_promedio: number
          stock_actual: number
          sugerencia: string
          talla: string
          uds_recibidas: number
          uds_vendidas: number
          veredicto: string
        }[]
      }
      reporte_distribucion_embudo: {
        Args: { p_coleccion?: string; p_linea?: string }
        Returns: {
          antiguedad_ponderada: number
          coleccion: string
          distribuido: number
          n_drops: number
          pct_full: number
          pct_parado_tienda: number
          pct_sin_rebaja: number
          pct_vendido: number
          primer_drop: string
          producido: number
          stock_bodega: number
          stock_online: number
          stock_outlet: number
          stock_tienda: number
          tiendas_alcanzadas: number
          ultimo_drop: string
          valor_parado: number
          vendido_full: number
          vendido_online: number
          vendido_outlet: number
          vendido_promo: number
          vendido_rebaja: number
          vendido_tienda: number
          vendido_total: number
        }[]
      }
      reporte_distribucion_lineas: {
        Args: { p_coleccion: string; p_dias_peso?: number }
        Returns: {
          linea: string
          pct_desviado: number
          productos: number
          sell_through: number
          stock_actual: number
          tiendas: number
          tiendas_ajustadas: number
          tiendas_faltaron: number
          tiendas_sobraron: number
          uds_despachadas: number
          uds_desviadas: number
          uds_vendidas: number
          valor_parado: number
        }[]
      }
      reporte_distribucion_productos: {
        Args: { p_coleccion: string; p_dias_peso?: number; p_linea: string }
        Returns: {
          dias_en_red: number
          foto: string
          pct_desviado: number
          product_id: string
          producto: string
          sell_through: number
          stock_actual: number
          tiendas: number
          tiendas_faltaron: number
          tiendas_sobraron: number
          uds_despachadas: number
          uds_desviadas: number
          uds_vendidas: number
          valor_parado: number
        }[]
      }
      reporte_distribucion_reparto: {
        Args: {
          p_coleccion: string
          p_dias_peso?: number
          p_linea?: string
          p_product_id?: string
        }
        Returns: {
          dias_en_tienda: number
          diferencia: number
          location_id: string
          pct_diferencia: number
          sell_through: number
          stock_actual: number
          tienda: string
          tipo_tienda: string
          uds_debio: number
          uds_recibidas: number
          uds_vendidas: number
          veredicto: string
        }[]
      }
      reporte_distribucion_tiendas: {
        Args: {
          p_coleccion?: string
          p_dias_ventana?: number
          p_linea?: string
        }
        Returns: {
          accion: string
          conclusion: string
          demanda_perdida: number
          location_id: string
          pct_agotados: number
          pct_parados: number
          sell_through: number
          skus_agotados: number
          skus_maduros: number
          skus_parados: number
          skus_recibidos: number
          stock_actual: number
          tienda: string
          tipo_tienda: string
          uds_a_outlet: number
          uds_paradas: number
          uds_recibidas: number
          uds_salieron: number
          uds_vendidas: number
          valor_parado: number
          valor_perdido: number
        }[]
      }
      reporte_eficiencia_actual: {
        Args: { p_dias?: number }
        Returns: {
          r_dimension_m2: number
          r_location_id: string
          r_meses_activa: number
          r_nombre: string
          r_ordenes: number
          r_ticket: number
          r_tipo_tienda: string
          r_ventas: number
          r_vpm: number
          r_vpm_vs_red: number
          r_zona: string
        }[]
      }
      reporte_ejecutivo_kpis: {
        Args: {
          canal_filtro?: string
          dias_atras: number
          location_filtro?: string
          p_hasta?: string
        }
        Returns: {
          ticket_promedio: number
          unidades_totales: number
          ventas_totales: number
        }[]
      }
      reporte_ejecutivo_productos: {
        Args: {
          canal_filtro?: string
          dias_atras: number
          limite?: number
          location_filtro?: string
          orden?: string
          p_hasta?: string
          zona_filtro?: string
        }
        Returns: {
          categoria: string
          clasificacion: string
          coleccion: string
          foto: string
          precio_prom_venta: number
          producto: string
          sell_through_pct: number
          sku: string
          stock_disponible: number
          unidades_vendidas: number
          wos: number
        }[]
      }
      reporte_kpis_comerciales: {
        Args: {
          dias_atras: number
          p_canal?: string
          p_hasta?: string
          p_location_id?: string
          p_zona?: string
        }
        Returns: {
          ingresos_netos: number
          pct_pedidos_con_descuento: number
          pct_pedidos_full_price: number
          pct_pedidos_rebajas: number
          ticket_promedio: number
          total_pedidos: number
          unidades_vendidas: number
          upt: number
        }[]
      }
      reporte_kpis_periodo_anterior: {
        Args: {
          dias_atras: number
          p_canal?: string
          p_hasta?: string
          p_location_id?: string
          p_zona?: string
        }
        Returns: {
          ingresos_netos: number
          pct_pedidos_con_descuento: number
          pct_pedidos_full_price: number
          pct_pedidos_rebajas: number
          ticket_promedio: number
          total_pedidos: number
          unidades_vendidas: number
          upt: number
        }[]
      }
      reporte_kpis_por_rango: {
        Args: {
          p_canal?: string
          p_desde: string
          p_hasta: string
          p_location_id?: string
          p_zona?: string
        }
        Returns: {
          ingresos_netos: number
          pct_pedidos_con_descuento: number
          pct_pedidos_full_price: number
          pct_pedidos_rebajas: number
          ticket_promedio: number
          total_pedidos: number
          unidades_vendidas: number
          upt: number
        }[]
      }
      reporte_matriz_tallas_producto: {
        Args: {
          p_location_id?: string
          p_product_id: string
          p_umbral_brecha?: number
        }
        Returns: {
          brecha_pct: number
          cargado_pct: number
          demanda_pct: number
          estado: string
          orden_talla: number
          ritmo_semanal: number
          sell_through_pct: number
          skus: string
          stock_bodega: number
          stock_tiendas: number
          talla: string
          ubicaciones_con_talla: number
          ubicaciones_total: number
          und_asignadas: number
          und_recibidas: number
          und_vendidas: number
          und_vendidas_vida: number
          wos_talla: number
        }[]
      }
      reporte_mayor_stock_baja_rotacion: {
        Args: {
          p_coleccion?: string
          p_limite?: number
          p_linea?: string
          p_min_stock?: number
        }
        Returns: {
          adu: number
          coleccion: string
          color: string
          costo_total: number
          foto: string
          ingreso_total: number
          inventario_total: number
          linea: string
          pct_evacuado: number
          producto: string
          ranking: number
          semaforo: string
          stock_bodega: number
          stock_online: number
          stock_outlet: number
          stock_tiendas: number
          tiempo_vida: number
          ubicacion_dominante: string
          venta_actual: number
        }[]
      }
      reporte_mayoristas_canal: {
        Args: { p_desde: string; p_hasta: string }
        Returns: {
          clientes: number
          cumplimiento: number
          cumplimiento_a_la_fecha: number
          facturas: number
          facturas_anuladas: number
          meta: number
          meta_a_la_fecha: number
          ticket: number
          unidades: number
          var_aa: number
          var_ant: number
          venta: number
          venta_aa: number
          venta_ant: number
        }[]
      }
      reporte_mayoristas_cartera: {
        Args: { p_vendedor?: string }
        Returns: {
          actualizado_en: string
          cliente: string
          cliente_id: string
          dias_max_vencido: number
          factura_mas_antigua: string
          facturas: number
          pct_vencido: number
          por_vencer: number
          saldo: number
          vencido_1_30: number
          vencido_31_60: number
          vencido_61_90: number
          vencido_90: number
          vencido_total: number
          vendedor_id: string
          vendedora: string
        }[]
      }
      reporte_mayoristas_cartera_detalle: {
        Args: { p_cliente: string }
        Returns: {
          dias_vencido: number
          fecha: string
          punto_entrega: string
          saldo: number
          terminos: string
          total: number
          tramo: string
          tranid: string
          vencimiento: string
        }[]
      }
      reporte_mayoristas_clientes: {
        Args: { p_desde: string; p_hasta: string; p_vendedor?: string }
        Returns: {
          cliente: string
          cliente_id: string
          dias_sin_compra: number
          estado: string
          facturas: number
          participacion: number
          puntos_entrega: number
          ticket: number
          ultima_compra: string
          unidades: number
          var_aa: number
          var_ant: number
          vendedor_id: string
          vendedora: string
          venta: number
          venta_aa: number
          venta_ant: number
        }[]
      }
      reporte_mayoristas_composicion: {
        Args: {
          p_desde: string
          p_dimension: string
          p_hasta: string
          p_vendedor?: string
        }
        Returns: {
          grupo: string
          margen_pct: number
          orden: number
          pct_unidades: number
          pct_venta: number
          unidades: number
          venta: number
        }[]
      }
      reporte_mayoristas_composicion_detalle: {
        Args: {
          p_desde: string
          p_dimension: string
          p_grupo: string
          p_hasta: string
          p_vendedor?: string
        }
        Returns: {
          cliente: string
          cliente_id: string
          facturas: number
          pct_grupo: number
          unidades: number
          vendedor_id: string
          vendedora: string
          venta: number
        }[]
      }
      reporte_mayoristas_factura_detalle: {
        Args: { p_factura: string }
        Returns: {
          coleccion: string
          image_url: string
          linea: string
          precio_unitario: number
          producto: string
          tallas: string
          unidades: number
          valor: number
        }[]
      }
      reporte_mayoristas_facturas: {
        Args: {
          p_cliente?: string
          p_desde: string
          p_hasta: string
          p_vendedor?: string
        }
        Returns: {
          cliente: string
          cliente_id: string
          estado: string
          factura: string
          fecha: string
          nota_credito: string
          punto_entrega: string
          referencias: number
          unidades: number
          valor: number
          vendedor_id: string
          vendedora: string
        }[]
      }
      reporte_mayoristas_indicadores: {
        Args: { p_desde: string; p_hasta: string; p_vendedor?: string }
        Returns: {
          cobertura_costo_pct: number
          concentracion_top3_pct: number
          descuento_comercial_pct: number
          descuento_comercial_pct_ant: number
          margen_pct: number
          margen_pct_ant: number
          precio_promedio: number
          precio_promedio_ant: number
          upt: number
          upt_ant: number
        }[]
      }
      reporte_mayoristas_ordenes_duplicadas: {
        Args: { p_desde: string; p_hasta: string }
        Returns: {
          cliente: string
          fecha: string
          motivo: string
          orden: string
          orden_relacionada: string
          unidades: number
          valor: number
        }[]
      }
      reporte_mayoristas_ordenes_no_despachadas: {
        Args: { p_desde: string; p_hasta: string; p_vendedor?: string }
        Returns: {
          cliente: string
          fecha: string
          orden: string
          pct_facturado: number
          productos_faltantes: string
          unidades_no_facturadas: number
          unidades_pedidas: number
          valor_no_facturado: number
          vendedora: string
        }[]
      }
      reporte_mayoristas_ordenes_pendientes: {
        Args: { p_vendedor?: string }
        Returns: {
          cliente: string
          dias: number
          estado: string
          fecha: string
          orden: string
          unidades_pedidas: number
          unidades_pendientes: number
          valor_pedido: number
          valor_pendiente: number
          vendedora: string
        }[]
      }
      reporte_mayoristas_pedido_vs_facturado: {
        Args: {
          p_agrupar?: string
          p_desde: string
          p_hasta: string
          p_vendedor?: string
        }
        Returns: {
          facturado_uds: number
          facturado_valor: number
          grupo: string
          grupo_id: string
          no_facturado_uds: number
          no_facturado_valor: number
          ordenes: number
          pct_uds: number
          pct_valor: number
          pedido_uds: number
          pedido_valor: number
          pendiente_uds: number
          pendiente_valor: number
        }[]
      }
      reporte_mayoristas_recaudo: {
        Args: { p_desde: string; p_hasta: string; p_vendedor?: string }
        Returns: {
          cliente: string
          cliente_id: string
          facturas_pagadas: number
          notas_credito: number
          por_asiento: number
          por_pago: number
          recaudo: number
          ultimo_pago: string
          vendedor_id: string
          vendedora: string
        }[]
      }
      reporte_mayoristas_recaudo_mensual: {
        Args: { p_meses?: number; p_vendedor?: string }
        Returns: {
          mes: string
          notas_credito: number
          recaudo: number
        }[]
      }
      reporte_mayoristas_recencia: {
        Args: { p_hasta: string; p_vendedor?: string }
        Returns: {
          clientes: number
          orden: number
          pct_venta_12m: number
          tramo: string
          venta_12m: number
        }[]
      }
      reporte_mayoristas_rfm: {
        Args: { p_vendedor?: string }
        Returns: {
          cartera_vencida: boolean
          cliente: string
          cliente_id: string
          compras_12m: number
          dias_sin_compra: number
          facturas_12m: number
          primera_compra: string
          saldo: number
          segmento: string
          segmento_orden: number
          ticket_12m: number
          ultima_compra: string
          vencido_60: number
          vendedor_id: string
          vendedora: string
        }[]
      }
      reporte_mayoristas_sin_venta: {
        Args: { p_dias?: number; p_limite?: number }
        Returns: {
          coleccion: string
          dias_sin_venta: number
          fecha_inventario: string
          image_url: string
          linea: string
          precio_retail: number
          producto: string
          producto_id: string
          sku_padre: string
          stock_reserva: number
          tallas_con_stock: number
          ultima_venta_mayorista: string
        }[]
      }
      reporte_mayoristas_top_productos: {
        Args: {
          p_desde: string
          p_hasta: string
          p_limite?: number
          p_vendedor?: string
        }
        Returns: {
          clientes: number
          coleccion: string
          descuento_comercial_pct: number
          image_url: string
          linea: string
          margen_pct: number
          pct_venta: number
          precio_mayorista: number
          precio_retail_sin_iva: number
          producto: string
          producto_id: string
          semanas_vida: number
          stock_reserva_distribuidores: number
          unidades: number
          venta: number
        }[]
      }
      reporte_mayoristas_top_productos_obsoleta: {
        Args: {
          p_desde: string
          p_hasta: string
          p_limite?: number
          p_vendedor?: string
        }
        Returns: {
          clientes: number
          coleccion: string
          descuento_comercial_pct: number
          image_url: string
          linea: string
          margen_pct: number
          pct_venta: number
          precio_mayorista: number
          precio_retail_sin_iva: number
          producto: string
          producto_id: string
          stock_reserva_distribuidores: number
          unidades: number
          venta: number
        }[]
      }
      reporte_mayoristas_vendedora: {
        Args: { p_desde: string; p_hasta: string }
        Returns: {
          clientes: number
          clientes_nuevos: number
          clientes_perdidos: number
          cumplimiento: number
          cumplimiento_a_la_fecha: number
          facturas: number
          meta: number
          meta_a_la_fecha: number
          participacion: number
          ticket: number
          unidades: number
          var_aa: number
          var_ant: number
          vendedor_id: string
          vendedora: string
          venta: number
          venta_aa: number
          venta_ant: number
        }[]
      }
      reporte_metricas_tienda_individual: {
        Args: { dias_atras: number; p_hasta?: string; p_location_id: string }
        Returns: {
          mejor_dia_semana: string
          pedidos_promedio_diario_actual: number
          pedidos_promedio_diario_anterior: number
          peor_dia_semana: string
          unidades_promedio_diario_actual: number
          unidades_promedio_diario_anterior: number
          venta_mejor_dia: number
          venta_peor_dia: number
          venta_promedio_diaria_actual: number
          venta_promedio_diaria_anterior: number
          venta_promedio_finde: number
          venta_promedio_semana: number
        }[]
      }
      reporte_metricas_zona: {
        Args: {
          dias_atras: number
          p_canal?: string
          p_hasta?: string
          p_zona?: string
        }
        Returns: {
          mejor_dia_semana: string
          pedidos_promedio_diario_actual: number
          pedidos_promedio_diario_anterior: number
          peor_dia_semana: string
          unidades_promedio_diario_actual: number
          unidades_promedio_diario_anterior: number
          venta_mejor_dia: number
          venta_peor_dia: number
          venta_promedio_diaria_actual: number
          venta_promedio_diaria_anterior: number
          venta_promedio_finde: number
          venta_promedio_semana: number
        }[]
      }
      reporte_notas_credito_directa: {
        Args: { p_dias?: number }
        Returns: {
          alerta: string
          canal: string
          dias: number
          emitida_dian: boolean
          factura_tranid: string
          fecha: string
          fecha_factura: string
          monto_con_iva: number
          numero_pos: string
          tienda: string
          tranid: string
          zona: string
        }[]
      }
      reporte_ordenes_sin_facturar: {
        Args: { p_dias?: number; p_solo_pendientes?: boolean }
        Returns: {
          alerta: string
          canal: string
          dias: number
          dias_hasta_factura: number
          estado: string
          estado_nombre: string
          factura_tranid: string
          fecha: string
          fecha_factura: string
          monto_con_iva: number
          tienda: string
          tranid: string
          zona: string
        }[]
      }
      reporte_pareto_categorias: {
        Args: {
          dias_atras: number
          p_canal?: string
          p_hasta?: string
          p_location_id?: string
        }
        Returns: {
          categoria: string
          ingresos: number
          pct_participacion: number
          unidades: number
        }[]
      }
      reporte_participacion_genero: {
        Args: {
          p_canal?: string
          p_dias?: number
          p_tienda?: string
          p_zona?: string
        }
        Returns: {
          brecha_pp: number
          genero: string
          pct_stock: number
          pct_venta_uds: number
          pct_venta_valor: number
          sell_through: number
          stock: number
          uds_vendidas: number
          venta_neta: number
        }[]
      }
      reporte_pct_ventas_por_tipo: {
        Args: {
          dias_atras: number
          p_canal?: string
          p_hasta?: string
          p_location_id?: string
          p_zona?: string
        }
        Returns: {
          cobertura_costo_pct: number
          costo_total: number
          desc_prom_full_price: number
          desc_prom_promo: number
          desc_prom_rebajas: number
          ingresos_desc_promo: number
          ingresos_full_price: number
          ingresos_rebajas: number
          ingresos_total: number
          margen_bruto_pct: number
          pct_desc_promo: number
          pct_full_price: number
          pct_rebajas: number
          utilidad_bruta: number
          venta_neta_sin_iva: number
        }[]
      }
      reporte_pedidos_detalles_descuento: {
        Args: {
          dias_atras: number
          p_canal?: string
          p_hasta?: string
          p_location_id?: string
        }
        Returns: {
          detalle_descuento: string
          lineas: number
        }[]
      }
      reporte_pedidos_por_tipo_venta: {
        Args: {
          dias_atras: number
          p_canal?: string
          p_hasta?: string
          p_location_id?: string
          p_tipo?: string
        }
        Returns: {
          cantidad: number
          categoria: string
          compare_at_price: number
          descuento_otorgado: number
          fecha: string
          numero_pedido: string
          precio: number
          producto: string
          sku: string
          sucursal: string
          tipo_venta: string
        }[]
      }
      reporte_pedidos_por_tipo_venta_v2: {
        Args: {
          dias_atras: number
          p_canal?: string
          p_coleccion?: string
          p_hasta?: string
          p_location_id?: string
          p_tipo?: string
        }
        Returns: {
          cantidad: number
          categoria: string
          coleccion: string
          compare_at_price: number
          descuento_otorgado: number
          fecha: string
          numero_pedido: string
          precio: number
          producto: string
          sku: string
          sucursal: string
          tipo_venta: string
        }[]
      }
      reporte_pedidos_por_tipo_venta_v3: {
        Args: {
          dias_atras: number
          p_canal?: string
          p_coleccion?: string
          p_detalle?: string
          p_hasta?: string
          p_location_id?: string
          p_tipo?: string
        }
        Returns: {
          cantidad: number
          categoria: string
          coleccion: string
          compare_at_price: number
          descuento_otorgado: number
          detalle_descuento: string
          fecha: string
          numero_pedido: string
          precio: number
          producto: string
          sku: string
          sucursal: string
          tipo_venta: string
        }[]
      }
      reporte_pendientes_facturacion: {
        Args: {
          p_buscar?: string
          p_canal?: string
          p_desde: string
          p_estado?: string
          p_hasta: string
          p_location_id?: string
          p_solo_pendientes?: boolean
          p_zona?: string
        }
        Returns: {
          ajuste_sugerido: string
          articulos: number
          canal: string
          colaborador: string
          cufe: string
          descuento: number
          dias_sin_facturar: number
          diferencia_facturacion: number
          documento_ajuste: string
          emitida_dian: boolean
          es_gift_card: boolean
          estado_despacho: string
          estado_facturacion: string
          estado_pago: string
          facturas_asociadas: number
          fecha_factura: string
          fecha_nota: string
          fecha_pedido: string
          impuesto: number
          metodo_pago: string
          monto_ajuste: number
          nota_credito: string
          numero_factura: string
          numero_pos: string
          origen_ajuste: string
          pedido: string
          regla_factura: string
          sucursal: string
          tiene_nota: boolean
          valor_facturado: number
          venta_bruta: number
          venta_neta: number
          venta_total: number
          zona: string
        }[]
      }
      reporte_presupuesto_por_canal: {
        Args: { p_desde?: string; p_hasta?: string }
        Returns: {
          canal: string
          pct_cumplimiento: number
          presupuesto: number
          venta: number
        }[]
      }
      reporte_presupuesto_por_tienda: {
        Args: { p_desde?: string; p_hasta?: string }
        Returns: {
          presupuesto: number
          tienda: string
        }[]
      }
      reporte_productos_por_categoria: {
        Args: {
          dias_atras: number
          p_canal?: string
          p_categoria?: string
          p_hasta?: string
          p_location_id?: string
        }
        Returns: {
          clasificacion: string
          coleccion: string
          estado_salud: string
          foto: string
          product_id: string
          producto: string
          stock_total: number
          und_full_price: number
          und_promo: number
          und_rebajas: number
          und_total: number
          venta_prom_semanal: number
          wos: number
        }[]
      }
      reporte_productos_trending: {
        Args: Record<PropertyKey, never>
        Returns: {
          alerta_tendencia: string
          crecimiento_pct: number
          foto: string
          producto: string
          sku: string
          ventas_periodo_anterior: number
          ventas_semana_actual: number
        }[]
      }
      reporte_proyeccion_insumos: {
        Args: {
          p_crecimiento?: number
          p_desde?: string
          p_dias?: number
          p_hasta?: string
        }
        Returns: {
          a_comprar: number
          consumo_dia: number
          demanda: number
          dias_base: number
          insumo: string
          location_id: string
          sku: string
          stock_actual: number
          tienda: string
          tipo_tienda: string
          unidades_base: number
        }[]
      }
      reporte_ranking_tiendas: {
        Args: { dias_atras: number; p_canal?: string; p_hasta?: string }
        Returns: {
          inventario_valorado: number
          pct_venta_full_price: number
          ticket_promedio: number
          tienda: string
          unidades_vendidas: number
          upt: number
          ventas_totales: number
          zona: string
        }[]
      }
      reporte_ranking_tiendas_anterior: {
        Args: { dias_atras: number; p_canal?: string; p_hasta?: string }
        Returns: {
          pct_venta_full_price: number
          ticket_promedio: number
          tienda: string
          unidades_vendidas: number
          upt: number
          ventas_totales: number
        }[]
      }
      reporte_rebajas_activas: {
        Args: {
          p_coleccion?: string
          p_dias_venta?: number
          p_genero?: string
          p_linea?: string
          p_solo_con_stock?: boolean
        }
        Returns: {
          coleccion: string
          fecha_inicio: string
          foto: string
          genero: string
          linea: string
          pct_descuento: number
          precio_actual: number
          product_id: string
          producto: string
          pvp: number
          semanas_vida: number
          sku: string
          stock_total: number
          und_desde_rebaja: number
          und_vendidas: number
          variantes: number
        }[]
      }
      reporte_rebajas_activas_sku: {
        Args: {
          p_coleccion?: string
          p_dias_venta?: number
          p_genero?: string
          p_linea?: string
          p_solo_con_stock?: boolean
        }
        Returns: {
          coleccion: string
          fecha_inicio: string
          foto: string
          genero: string
          linea: string
          pct_descuento: number
          precio_actual: number
          product_id: string
          producto: string
          pvp: number
          semanas_vida: number
          sku: string
          stock_bodega: number
          stock_online: number
          stock_sku: number
          stock_tiendas: number
          talla: string
          und_desde_rebaja: number
          und_vendidas: number
          variant_id: string
        }[]
      }
      reporte_rendimiento_red: {
        Args: {
          p_fecha_desde_actual?: string
          p_fecha_desde_base?: string
          p_fecha_hasta_actual?: string
          p_fecha_hasta_base?: string
        }
        Returns: {
          r_crecimiento_ventas: number
          r_crecimiento_vpm: number
          r_dimension_m2: number
          r_es_nueva: boolean
          r_es_same_store: boolean
          r_location_id: string
          r_nombre: string
          r_ordenes_actual: number
          r_ordenes_base: number
          r_semaforo: string
          r_ticket_actual: number
          r_ticket_base: number
          r_tipo_tienda: string
          r_ventas_actual: number
          r_ventas_base: number
          r_vpm_actual: number
          r_vpm_base: number
          r_zona: string
        }[]
      }
      reporte_reorden_insumos: {
        Args: Record<PropertyKey, never>
        Returns: {
          consumo_diario_total: number
          dias_autonomia: number
          estado_gestion: string
          foto: string
          insumo: string
          sku: string
          stock_cedi: number
        }[]
      }
      reporte_salud_inventario: {
        Args: { dias_atras: number; p_hasta?: string }
        Returns: {
          estado_salud: string
          inventario_total: number
          semanas_inventario: number
          tienda: string
          tipo: string
          venta_promedio_semanal: number
        }[]
      }
      reporte_same_store: {
        Args: {
          p_fecha_desde_actual?: string
          p_fecha_desde_base?: string
          p_fecha_hasta_actual?: string
          p_fecha_hasta_base?: string
        }
        Returns: {
          r_crecimiento_ventas: number
          r_crecimiento_vpm: number
          r_dimension_m2: number
          r_location_id: string
          r_nombre: string
          r_ordenes_actual: number
          r_ordenes_base: number
          r_semaforo: string
          r_ticket_actual: number
          r_ticket_base: number
          r_tipo_tienda: string
          r_ventas_actual: number
          r_ventas_base: number
          r_vpm_actual: number
          r_vpm_base: number
          r_zona: string
        }[]
      }
      reporte_tallas_producto_ubicacion: {
        Args: { p_product_id?: string }
        Returns: {
          es_bodega: boolean
          location_id: string
          orden_talla: number
          talla: string
          ubicacion: string
          unidades: number
          zona: string
        }[]
      }
      reporte_tipos_venta: {
        Args: {
          dias_atras: number
          p_canal?: string
          p_hasta?: string
          p_location_id?: string
        }
        Returns: {
          pct_unidades: number
          tipo_venta: string
          unidades: number
        }[]
      }
      reporte_top_bottom_digital: {
        Args: { dias_atras: number; p_hasta?: string }
        Returns: {
          producto: string
          unidades: number
          ventas_totales: number
        }[]
      }
      reporte_top_bottom_tiendas: {
        Args: { dias_atras: number; p_hasta?: string }
        Returns: {
          tienda: string
          unidades: number
          ventas_totales: number
        }[]
      }
      reporte_top_productos_global: {
        Args: {
          dias_atras: number
          p_canal?: string
          p_categoria?: string
          p_desde?: string
          p_hasta?: string
          p_limite?: number
          p_location_id?: string
          p_orden?: string
          p_zona?: string
        }
        Returns: {
          categoria: string
          clasificacion: string
          coleccion: string
          costo_inventario: number
          costo_venta: number
          foto: string
          pct_descuento: number
          pct_full_price: number
          pct_rebajas: number
          primera_venta: string
          producto: string
          semanas_vida: number
          sku: string
          stock_mayoristas: number
          stock_online: number
          stock_standby: number
          stock_tiendas: number
          stock_venta_directa: number
          tiendas: number
          und_digital: number
          und_outlets: number
          und_tiendas: number
          und_total: number
          venta_neta: number
          venta_neta_con_costo: number
        }[]
      }
      reporte_ventas_diarias: {
        Args: {
          p_canal?: string
          p_desde: string
          p_hasta: string
          p_location_id?: string
          p_zona?: string
        }
        Returns: {
          dia: string
          ingresos_netos: number
          ordenes: number
          unidades: number
        }[]
      }
      reporte_ventas_netsuite_csv: {
        Args: { p_desde: string; p_hasta: string }
        Returns: {
          factura: string
          fecha: string
          items: number
          iva: number
          sucursal: string
          unidades: number
          valor_sin_iva: number
          valor_total: number
        }[]
      }
      reporte_ventas_por_canal: {
        Args: { p_desde: string; p_hasta: string }
        Returns: {
          canal: string
          ingresos_netos: number
          ordenes: number
          unidades: number
        }[]
      }
      reporte_ventas_por_vendedor: {
        Args: {
          p_anio: number
          p_location_id?: string
          p_mes: number
          p_zona?: string
        }
        Returns: {
          nombre_vendedor: string
          pct_activaciones: number
          pct_cumplimiento: number
          pct_full_price: number
          pct_rebajas: number
          presupuesto: number
          rol: string
          shopify_user_id: string
          ticket_promedio: number
          tienda: string
          tipo_contrato: string
          total_pedidos: number
          unidades_vendidas: number
          upt: number
          venta_bruta: number
          venta_neta: number
        }[]
      }
      reporte_wos_categoria_global: {
        Args: {
          dias_atras: number
          p_hasta?: string
          p_location_ids?: string[]
        }
        Returns: {
          categoria: string
          estado_salud: string
          inventario_total: number
          location_id: string
          pct_full_price: number
          pct_rebajado: number
          semanas_inventario: number
          tienda: string
          venta_promedio_semanal: number
        }[]
      }
      reporte_wos_categoria_tienda: {
        Args: { dias_atras: number; p_hasta?: string; p_location_id: string }
        Returns: {
          categoria: string
          estado_salud: string
          inventario_total: number
          semanas_inventario: number
          venta_promedio_semanal: number
        }[]
      }
      reserva_showroom_consolidado: {
        Args: Record<PropertyKey, never>
        Returns: {
          empleados: string
          notas: string
          primera: string
          producto: string
          reservas: number
          sin_empleado: number
          sku: string
          talla: string
          ultima: string
          unidades: number
        }[]
      }
      resolver_direccion_co: {
        Args: { p_ciudad: string; p_departamento: string; p_zip?: string }
        Returns: Json
      }
      resolver_sku_traslados: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      resumen_pendientes_facturacion: {
        Args: {
          p_canal?: string
          p_desde: string
          p_hasta: string
          p_location_id?: string
          p_zona?: string
        }
        Returns: {
          articulos: number
          dias_max: number
          diferencia: number
          estado_facturacion: string
          gift_cards: number
          pedidos: number
          venta_neta: number
        }[]
      }
      reverso_resumen_ticket: { Args: { p_ticket_id: string }; Returns: Json }
      revisar_contenido: {
        Args: { p_notas?: string; p_prendas: Json; p_ticket_id: string }
        Returns: Json
      }
      rpc_inv_ejec_alertas: {
        Args: { p_fecha?: string }
        Returns: {
          codigo: string
          detalle: string
          severidad: string
          valor: number
        }[]
      }
      rpc_inv_ejec_fechas: {
        Args: Record<PropertyKey, never>
        Returns: {
          filas: number
          snapshot_anterior: string
          snapshot_date: string
          tiene_costo: boolean
        }[]
      }
      rpc_inv_ejec_kpis: {
        Args: { p_fecha?: string; p_sub_tipos?: string[] }
        Returns: {
          bodegas: number
          costo_actual: number
          costo_anterior: number
          costo_unit_prom: number
          fecha: string
          fecha_anterior: string
          lineas: number
          skus: number
          uds_actual: number
          uds_anterior: number
          var_costo: number
          var_uds: number
        }[]
      }
      rpc_inv_ejec_linea_detalle: {
        Args: { p_fecha?: string; p_linea: string }
        Returns: {
          bodega: string
          costo_actual: number
          tipo_bodega: string
          uds_actual: number
          uds_anterior: number
          var_pct: number
        }[]
      }
      rpc_inv_ejec_por_bodega: {
        Args: { p_fecha?: string; p_sub_tipos?: string[]; p_tipos?: string[] }
        Returns: {
          bodega: string
          costo_actual: number
          costo_anterior: number
          costo_unit_prom: number
          en_traslados: boolean
          part_costo: number
          part_uds: number
          tipo_bodega: string
          uds_actual: number
          uds_anterior: number
          var_costo: number
          var_uds: number
        }[]
      }
      rpc_inv_ejec_por_linea: {
        Args: { p_fecha?: string; p_min_uds?: number; p_sub_tipos?: string[] }
        Returns: {
          costo_actual: number
          costo_unit_prom: number
          delta_uds: number
          fuente_ingreso: string
          ingreso_prov_costo: number
          ingreso_prov_uds: number
          linea: string
          part_costo: number
          salida_neta_uds: number
          sub_tipo: string
          uds_actual: number
          uds_anterior: number
          var_pct: number
        }[]
      }
      sincronizar_params_desde_tipo_tienda: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      snapshot_netsuite_al_subir: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      snapshot_proyecciones_diario: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      sources_digitales: { Args: Record<PropertyKey, never>; Returns: string[] }
      stock_general_por_producto: {
        Args: Record<PropertyKey, never>
        Returns: {
          product_id: string
          stock_total: number
        }[]
      }
      stock_insumos_agregado: {
        Args: Record<PropertyKey, never>
        Returns: {
          sku: string
          stock_total: number
          titulo: string
        }[]
      }
      top_productos_tienda: {
        Args: { p_clave: string; p_dias?: number; p_limite?: number }
        Returns: {
          image_url: string
          linea: string
          pct_full: number
          producto: string
          unidades: number
          venta: number
        }[]
      }
      top5_articulos_hoy: { Args: { p_fecha?: string }; Returns: Json }
      ubicaciones_reporte_facturacion: {
        Args: { p_desde: string; p_hasta: string; p_zona?: string }
        Returns: {
          location_id: string
          nombre: string
          pedidos: number
          zona: string
        }[]
      }
      upsert_product_catalog_safe: {
        Args: { products_json: Json }
        Returns: undefined
      }
      user_has_permission: {
        Args: { p_action_key: string; p_module_key: string; p_user_id: string }
        Returns: boolean
      }
      ventas_vivo: { Args: Record<PropertyKey, never>; Returns: Json }
      whatsapp_acumulado_digital: {
        Args: { p_fecha?: string }
        Returns: {
          pct_cumpl: number
          presupuesto: number
          sub_canal: string
          venta: number
        }[]
      }
      whatsapp_acumulado_tiendas: {
        Args: { p_fecha?: string }
        Returns: {
          ciudad: string
          es_outlet: boolean
          pct_cumpl: number
          presupuesto: number
          tienda: string
          venta: number
          zona: string
        }[]
      }
      whatsapp_cron_toggle: {
        Args: { p_activo: boolean; p_jobname: string }
        Returns: {
          activo: boolean
          jobname: string
        }[]
      }
      whatsapp_crons_listar: {
        Args: Record<PropertyKey, never>
        Returns: {
          activo: boolean
          horario_bogota: string
          jobid: number
          jobname: string
          schedule: string
        }[]
      }
      whatsapp_cumplimiento_mes: {
        Args: { p_fecha?: string; p_zona?: string }
        Returns: {
          cierre_conservador: number
          cierre_optimista: number
          cierre_probable: number
          dias_mes: number
          dias_transcurridos: number
          nombre: string
          pct_cumpl: number
          presupuesto_fecha: number
          presupuesto_mes: number
          ticket: number
          tipo: string
          transacciones: number
          unidades: number
          venta: number
          zona: string
        }[]
      }
      whatsapp_detalle_tienda: {
        Args: { p_busqueda: string; p_fecha?: string; p_limite?: number }
        Returns: {
          linea: string
          pct_full: number
          producto: string
          tienda: string
          transacciones: number
          unidades: number
          venta: number
        }[]
      }
      whatsapp_mayoristas_dia: {
        Args: { p_fecha?: string }
        Returns: {
          presupuesto_dia: number
          presupuesto_fecha: number
          presupuesto_mes: number
          ultima_sync: string
          unidades_dia: number
          vendedor_id: string
          vendedora: string
          venta_dia: number
          venta_mes: number
        }[]
      }
      whatsapp_mover_ya: {
        Args: { p_limite?: number }
        Returns: {
          disponible: number
          image_url: string
          linea: string
          producto: string
          ritmo_semanal: number
          semanas_cobertura: number
          stand_by: number
          tiendas_agotadas: number
          tiendas_vendiendo: number
        }[]
      }
      whatsapp_proyeccion_accionable: {
        Args: { p_fecha?: string }
        Returns: {
          accionable: string
          brecha: number
          cierre_conservador: number
          cierre_optimista: number
          cierre_probable: number
          dias_mes: number
          dias_transcurridos: number
          nombre: string
          pct_cierre: number
          pct_descuento: number
          presupuesto: number
          tendencia: number
          ticket: number
          ticket_nal: number
          tipo: string
          upt: number
          upt_nal: number
          venta: number
          zona: string
        }[]
      }
      whatsapp_resumen_traslados: {
        Args: Record<PropertyKey, never>
        Returns: {
          agotadas: number
          ciudad: string
          dias: number
          lineas: number
          tienda: string
          unidades: number
        }[]
      }
      whatsapp_totales_dia: {
        Args: { p_fecha?: string }
        Returns: {
          dias_mes: number
          dias_transcurridos: number
          fecha: string
          pct_acum: number
          pct_dia: number
          presupuesto_acum: number
          presupuesto_dia: number
          venta_acum: number
          venta_dia: number
        }[]
      }
      whatsapp_ventas_zona: {
        Args: { p_fecha?: string }
        Returns: {
          ciudad: string
          neta: number
          pct_cumpl: number
          presupuesto_dia: number
          tienda: string
          uds: number
          zona: string
        }[]
      }
      zonas_reporte_facturacion: {
        Args: { p_desde: string; p_hasta: string }
        Returns: {
          pedidos: number
          zona: string
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
