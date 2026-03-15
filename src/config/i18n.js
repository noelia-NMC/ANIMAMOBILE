import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  es: {
    translation: {
      settings: {
        title: 'Ajustes',
        notifications_section: 'Notificaciones',
        event_reminders: 'Recordatorios de eventos',
        event_reminders_subtitle: 'Te avisa antes de tus eventos',
        event_reminders_disabled_title: 'Recordatorios desactivados',
        event_reminders_disabled_message:
          'Ya no se programarán nuevos recordatorios de eventos.\n\nOjo: los recordatorios que ya tenías programados pueden seguir apareciendo si ya estaban creados.',
        new_rescues: 'Nuevos rescates cerca',
        new_rescues_subtitle: 'Te avisa si aparece un rescate a 2 km de tu ubicación',
        rescues_alerts_title: 'Alertas de rescates cercanos',
        rescues_alerts_message:
          'ANIMA te avisará cuando aparezca un rescate nuevo dentro de un radio aproximado de 2 km cerca de tu ubicación.',
        preferences_section: 'Preferencias',
        language: 'Idioma',
        language_subtitle: 'Selecciona el idioma de la app',
        appearance: 'Apariencia',
        appearance_subtitle_real: 'Cambia entre modo claro y modo oscuro',
        light_mode_short: 'Claro',
        dark_mode_short: 'Oscuro',
        community_section: 'Soporte',
        contact_support: 'Contactar con soporte',
        contact_support_subtitle: 'Escríbenos si tienes dudas o problemas',
        propose_feature: 'Proponer una función',
        propose_feature_subtitle: 'Mándanos tu idea para mejorar ANIMA',
        about_section: 'Acerca de',
        terms_conditions: 'Términos y condiciones',
        terms_conditions_subtitle: 'Lee las condiciones generales de uso de la app',
        app_version: 'Versión de la app',
        logout_button: 'Cerrar sesión',
        logout_confirm_title: 'Cerrar sesión',
        logout_confirm_message: '¿Estás seguro de que quieres salir?',
        logout_error: 'No se pudo cerrar la sesión.',
        cancel: 'Cancelar',
        yes_logout: 'Sí, salir',
        close: 'Cerrar',
        error_alert: 'Error',
        error_open_mail: 'No se pudo abrir la app de correo.',
        terms_placeholder_long:
          'Este es un texto provisional de términos y condiciones para {{brand}}. Aquí se explicará que la aplicación ayuda a reportar rescates, visualizar alertas, recibir notificaciones y facilitar la comunicación entre usuarios. También se indicará que cada persona es responsable del uso que haga de la información publicada, que los reportes deben ser reales y respetuosos, y que no se debe usar la plataforma para contenido falso, ofensivo o engañoso. Además, se podrá incluir que ANIMA intenta apoyar el rescate animal, pero no garantiza atención veterinaria inmediata ni intervención física directa.',
      },

      navigation: {
        first_pet: 'Registra tu primera mascota',
        events: 'Calendario de eventos',
        profile: 'Mi perfil',
        edit_profile: 'Editar mi perfil',
        edit_pet: 'Editar perfil de mascota',
        add_pet: 'Añadir nueva mascota',
        collar: 'Collar inteligente',
        collar_graphs: 'Gráficos del collar',
        collar_location: 'Ubicación GPS',
        collar_alerts: 'Alertas del collar',
        collar_history: 'Historial y reportes',
        reports: 'Mis reportes',
        teleconsult: 'Teleconsulta veterinaria',
        comments: 'Comentarios',
        clinics_map: 'Clínicas veterinarias',
        settings: 'Configuración',
        training: 'Guía de adiestramiento',
        chatbot: 'Asistente',
      },

      drawer: {
        home: 'Inicio',
        rescue: 'Yo rescato',
        rescues: 'Ver rescates',
        community: 'Comunidad',
        teleconsult: 'Teleconsulta',
        clinics: 'Clínicas Maps',
        rescue_mode: 'Modo rescate',
        guest: 'Invitado',
        owner_prefix: 'Prop:',
        logout: 'Cerrar sesión',
        logout_guest: 'Salir del modo rescate',
        logout_title: 'Cerrar sesión',
        logout_guest_title: 'Salir del modo rescate',
        logout_message: '¿Estás seguro de que quieres salir?',
        logout_guest_message: '¿Estás seguro de que quieres salir del modo rescate?',
        loading: 'Cargando...',
        my_pet: 'Mi Mascota',
        you: 'Tú',
        yes_exit: 'Sí, salir',
        cancel: 'Cancelar',
      },

      home: {
        greeting: '¡Hola, {{name}}!',
        howAreYou: '¿Cómo te sientes hoy?',
        loading_profiles: 'Cargando perfiles...',
        no_pets_title: 'No tienes mascotas',
        no_pets_message: 'Vamos a registrar tu primera mascota.',
        profiles_error: 'No se pudo obtener la información de tus mascotas.',
        no_pet_profile: 'No hay perfil de mascota para mostrar.',
        guest_header_subtitle: 'Modo rescate solidario',
        guest_welcome_message: '¡Hola, {{name}}!',
        guest_welcome_name:
          'Gracias por ayudar. Desde aquí puedes reportar animalitos y ver rescates activos.',
        guest_card_report_title: 'Reportar animalito',
        guest_card_report_description: 'Publica si viste un animalito que necesita ayuda',
        guest_card_rescues_title: 'Ver rescates',
        guest_card_rescues_description: 'Mira publicaciones y casos activos de rescate',
        header_subtitle: 'Cuidamos a tu mejor amigo',
        welcome_back: '¡Hola de nuevo!',
        ready_for_action: '{{name}}, ¿listo para la acción?',
        card_collar_title: 'Ver collar',
        card_collar_description: 'Monitoreo en tiempo real',
        card_profile_title: 'Mi perfil',
        card_profile_description: 'Tu info y la de tus mascotas',
        card_settings_title: 'Ajustes',
        card_settings_description: 'Configurar app',
        bottom_home: 'Inicio',
        bottom_reports: 'Reportes',
        bottom_events: 'Eventos',
        bottom_training: 'Adiestrar',
        select_pet: 'Selecciona una mascota',
        add_another_pet: 'Añadir otra mascota',
        clinic_info: 'Información de clínica',
        linked_clinic: 'Clínica vinculada',
        no_address_registered: 'Sin dirección registrada',
        not_belongs_clinic: 'Aún no perteneces a una clínica',
        not_belongs_clinic_message:
          'Tu mascota no tiene collar o aún no está vinculada a una clínica. Cuando lo esté, podrás acceder a televeterinaria, monitoreo y otras funciones.',
        go_to_televet: 'Ir a televeterinaria',
        link_pet_or_collar: 'Vincular mascota o collar',
      },

      reportes: {
        exportTitle: 'Exportar reportes',
        exportDescription:
          'Genera y comparte tus reportes en PDF o Excel de forma clara y organizada.',
        step1: 'Paso 1 — Selecciona qué quieres exportar',
        step2: 'Paso 2 — Selecciona el formato',
        step3: 'Paso 3 — Configura el reporte',
        selectDate: 'Selecciona una fecha',
        selected: 'Seleccionado',
        tapToAdd: 'Toca para añadir',
        pet: 'Mascota',
        allPets: 'Todas las mascotas',
        allPetsFileName: 'Todas las mascotas',
        dateRange: 'Rango de fechas',
        from: 'Desde',
        to: 'Hasta',
        generating: 'Generando...',
        generateAndShare: 'Generar y compartir',
        generatedOk: 'El reporte se generó correctamente.',
        generateError: 'No se pudo generar el reporte.',
        loadPetsError: 'No se pudieron cargar tus mascotas.',
        missingInfoTitle: 'Falta información',
        selectAtLeastOneType: 'Selecciona al menos un tipo de reporte.',
        invalidRangeTitle: 'Rango no válido',
        invalidRangeMessage: 'La fecha de inicio no puede ser mayor que la fecha de fin.',
        formatsBadge: 'PDF / Excel',
        types: {
          events: 'Eventos',
          eventsDesc: 'Exporta eventos programados de tus mascotas',
          teleconsults: 'Teleconsultas',
          teleconsultsDesc: 'Exporta el historial de teleconsultas',
          rescues: 'Rescates',
          rescuesDesc: 'Exporta reportes y actividad de rescates',
        },
        formats: {
          pdfDesc: 'Documento listo para compartir o imprimir',
          excelDesc: 'Archivo editable para organizar y revisar datos',
        },
      },

      common: {
        ok: 'OK',
        save: 'Guardar',
        delete: 'Eliminar',
        cancel: 'Cancelar',
        exit: 'Salir',
        clear: 'Limpiar',
        close: 'Cerrar',
        error: 'Error',
        done: 'Listo',
        success: 'Éxito',
        permission_denied: 'Permiso denegado',
        location_disabled: 'Ubicación desactivada',
        events_channel: 'Eventos',
        rescues_channel: 'Rescates',
      },

      permissions: {
        events_notifications_required:
          'Para recibir recordatorios de eventos, debes permitir notificaciones en tu teléfono.',
        rescues_notifications_required:
          'Para recibir alertas de rescates cercanos, debes permitir notificaciones en tu teléfono.',
        rescues_location_required:
          'Para detectar rescates cerca de ti, debes permitir ubicación mientras usas la app.',
      },

      eventos: {
        loadingAgenda: 'Cargando tu agenda...',
        defaultPetName: 'Tu mascota',
        unspecifiedPet: 'No especificada',

        header: {
          eventsOf: 'Eventos del',
          past: '(pasado)',
          addButton: '+ AGREGAR',
          remindersDisabled: '🔕 Recordatorios desactivados en Ajustes.',
        },

        modal: {
          newEvent: 'Nuevo evento',
        },

        form: {
          title: 'Título del evento',
          titlePlaceholder: 'Ej: Vacuna antirrábica',
          pet: 'Mascota',
          type: 'Tipo de evento',
          time: 'Hora del evento',
          remindMe: 'Recordarme',
          remindersDisabledMessage:
            '🔕 Desactivado en Ajustes (se guardará el evento igual).',
          notes: 'Notas adicionales',
          notesPlaceholder: 'Información adicional, dosis, veterinario...',
        },

        empty: {
          noEvents: 'No hay eventos para este día.',
          addEvent: '¡Toca en "+ AGREGAR" para crear uno!',
        },

        reminders: {
          atMoment: 'En el momento del evento',
          fifteenMinutesBefore: '15 minutos antes',
          thirtyMinutesBefore: '30 minutos antes',
          oneHourBefore: '1 hora antes',
          twoHoursBefore: '2 horas antes',
          oneDayBefore: '1 día antes',
          twoDaysBefore: '2 días antes',
          oneWeekBefore: '1 semana antes',
        },

        types: {
          vacuna: 'Vacuna',
          consulta: 'Consulta',
          medicamento: 'Medicamento',
          baño: 'Baño',
          desparasitacion: 'Desparasitación',
          otro: 'Otro',
        },

        alerts: {
          noPetsTitle: 'No tienes mascotas',
          noPetsMessage:
            'Para usar el calendario, necesitas registrar una mascota.',
          loadInitialError:
            'No se pudo cargar la información. Por favor, intenta de nuevo.',
          reloadError: 'No se pudieron actualizar los eventos.',
          noPetsShortTitle: 'Sin mascotas',
          noPetsShortMessage:
            'Debes registrar una mascota primero para poder crear eventos.',
          selectDateTitle: 'Selecciona una fecha',
          selectDateMessage:
            'Por favor, elige un día en el calendario para agregar un evento.',
          pastDateTitle: 'Fecha pasada',
          pastDateMessage:
            'Puedes ver los eventos antiguos de este día ✅\n\nPero no puedes crear nuevos eventos en fechas pasadas.',
          titleRequired: 'El título es obligatorio',
          petRequired: 'Debe seleccionar una mascota',
          noPastEvents: 'No puedes crear eventos en fechas pasadas',
          successTitle: '¡Éxito!',
          savedWithoutReminder:
            'Evento guardado ✅\n\n🔕 Recordatorios desactivados en Ajustes, por eso no se programó ninguna notificación.',
          savedWithReminder: 'Evento guardado y recordatorio programado',
          savedAdjustedReminder:
            'Evento guardado ✅\n\n⚠️ El recordatorio elegido ya quedaba en el pasado, así que se programó “en el momento del evento”.',
          savedReminderError:
            'Evento guardado ✅\n\n⚠️ No se pudo programar el recordatorio.',
          permissionDeniedExtra:
            '\n\nRevisa permisos de notificaciones en Ajustes del teléfono.',
          unknownReminderExtra:
            '\n\nPuede ser por restricciones del sistema o permisos.',
          saveErrorPrefix: 'No se pudo guardar el evento: ',
          unknownError: 'Error desconocido',
          deleteConfirmTitle: 'Confirmar eliminación',
          deleteConfirmMessage:
            '¿Estás seguro de eliminar este evento y su recordatorio?',
          deleteSuccessTitle: '✅ Éxito',
          deleteSuccessMessage: 'Evento y recordatorio eliminados.',
          deleteError: 'No se pudo eliminar el evento.',
        },
      },

      notificaciones: {
        title: 'Notificaciones',
        empty: 'No tienes notificaciones aún.',
        actions: {
          clear: 'Vaciar',
        },
        alerts: {
          clearTitle: 'Vaciar notificaciones',
          clearMessage:
            '¿Seguro que quieres eliminar todo el historial?',
          notificationTitle: 'Notificación',
          noScreenAssociated:
            'No hay pantalla asociada a esta notificación.',
        },
      },

      teleconsulta: {
        error_title: 'Error',
        attention_title: 'Atención',
        unavailable_title: 'Teleconsulta no disponible',
        loading: 'Cargando teleconsultas...',
        title: 'Teleconsulta',
        subtitle: 'Consultas veterinarias remotas',
        new_consult: 'Nueva Consulta',
        new_consult_subtitle: 'Solicita una consulta veterinaria desde tu hogar',
        select_pet: 'Selecciona tu mascota',
        linked_clinic: 'Clínica vinculada',
        no_clinic_yet: 'Aún no perteneces a una clínica',
        no_clinic_address: 'Sin dirección registrada',
        no_clinic_message:
          'Tu mascota no tiene un collar ANIMA vinculado. Cuando lo tengas, podrás usar televeterinaria y monitoreo.',
        reason_label: 'Motivo de la consulta',
        reason_placeholder: 'Ejemplo: Mi perrito lleva dos días sin comer...',
        characters_suffix: 'caracteres (mínimo 10)',
        sending: 'Enviando solicitud...',
        request_consult: 'Solicitar Consulta',
        search_placeholder: 'Buscar por mascota, motivo, veterinario o clínica...',
        state: 'Estado',
        pet: 'Mascota',
        date: 'Fecha',
        today: 'Hoy',
        week: 'Semana',
        month: 'Mes',
        clear_filters: 'Limpiar filtros',
        my_consults: 'Mis Consultas',
        history: 'Historial de teleconsultas solicitadas',
        showing_results: 'Mostrando {{filtered}} de {{total}} consultas',
        results_found_one: 'Se encontraron {{count}} consulta',
        results_found_other: 'Se encontraron {{count}} consultas',
        no_consults_found: 'No se encontraron consultas',
        no_consults: 'No tienes consultas',
        no_consults_filters: 'No hay consultas que coincidan con los filtros aplicados.',
        no_consults_message: 'Cuando solicites una teleconsulta, aparecerá aquí.',
        register_pet_title: 'Registra tu mascota',
        register_pet_message:
          'Para solicitar una teleconsulta, primero necesitas registrar al menos una mascota.',
        register_pet_button: 'Registrar Mascota',
        need_pet_before_request:
          'Debes registrar una mascota antes de solicitar una consulta.',
        unavailable_message:
          'Tu mascota no tiene collar o no pertenece todavía a una clínica.',
        reason_required: 'Por favor, describe el motivo de la consulta.',
        reason_min:
          'El motivo debe tener al menos 10 caracteres para que el veterinario pueda entenderlo mejor.',
        success_title: '¡Perfecto!',
        success_message:
          'Tu solicitud fue enviada correctamente a {{clinic}}.',
        understood: 'Entendido',
        cancel_title: 'Cancelar Consulta',
        cancel_message: '¿Estás seguro de que deseas cancelar esta consulta?',
        no: 'No',
        yes_cancel: 'Sí, cancelar',
        cancelled_title: 'Consulta cancelada',
        cancelled_message: 'La consulta ha sido cancelada exitosamente.',
        invalid_date: 'Fecha no válida',
        pending: 'Pendiente',
        accepted: 'Aceptada',
        completed: 'Completada',
        rejected: 'Rechazada',
        cancelled: 'Cancelada',
        unknown: 'Desconocido',
        consult_for: 'Consulta para {{name}}',
        pet_default: 'Mascota',
        clinic: 'Clínica',
        no_clinic: 'Sin clínica',
        location: 'Ubicación',
        reason: 'Motivo',
        no_description: 'Sin descripción',
        veterinarian: 'Veterinario',
        join_video_call: 'Unirse a Videollamada',
        opening: 'Abriendo...',
        cancel_consult: 'Cancelar Consulta',
        no_video_link: 'No hay enlace de videollamada disponible.',
        open_link_error_title: 'No se pudo abrir el enlace',
        open_link_error_message:
          'Intenta nuevamente. Si el problema sigue, pide que te reenvíen un enlace de Meet válido.',
        video_error: 'No se pudo abrir el enlace de la videollamada.',
        load_data_error:
          'No se pudieron cargar tus datos. Verifica tu conexión e intenta de nuevo.',
        send_error: 'No se pudo enviar la solicitud.',
      },

      clinicas_map: {
        route_error_title: 'Error de ruta',
        route_error_message:
          'No se pudo calcular la ruta para {{mode}}.\n\nVerifica tu conexión e intenta nuevamente.',
        permission_denied_title: 'Permiso denegado',
        permission_denied_message:
          'AnimTech necesita acceso a tu ubicación para mostrarte clínicas cercanas.',
        location_error: 'No se pudo obtener la ubicación.',
        connection_error_title: 'Error de conexión',
        connection_error_message: 'Verifica tu conexión a internet e intenta nuevamente.',
        loading_location: 'Obteniendo tu ubicación...',
        loading_clinics: 'Cargando clínicas cercanas...',
        retry: 'Reintentar',
        no_address: 'Sin dirección',
        view_in_list: 'Ver en listado ↓',
        satellite: 'Satélite',
        map: 'Mapa',
        near: 'Cerca',
        normal: 'Normal',
        far: 'Lejos',
        searching: 'Buscando...',
        clinics_found: '{{count}} clínicas encontradas',
        no_address_specified: 'Sin dirección especificada',
        how_to_arrive: '¿Cómo quieres llegar?',
        calculating_route: 'Calculando ruta {{mode}}...',
        connection_error: 'Error de conexión',
      },

      transport: {
        auto: 'Auto',
        walk: 'Caminar',
        bicycle: 'Bicicleta',
        motorcycle: 'Moto',
      },

      rescues: {
        common: {
          date_not_available: 'Fecha no disponible',
          invalid_date: 'Fecha no válida',
          just_now: 'Hace un momento',
          minutes_ago_one: 'Hace 1 minuto',
          minutes_ago_other: 'Hace {{count}} minutos',
          hours_ago_one: 'Hace 1 hora',
          hours_ago_other: 'Hace {{count}} horas',
          one_day_ago: 'Hace 1 día',
          days_ago_one: 'Hace 1 día',
          days_ago_other: 'Hace {{count}} días',
          weeks_ago_one: 'Hace 1 semana',
          weeks_ago_other: 'Hace {{count}} semanas',
        },

        center: {
          title: 'Centro de rescates',
          subtitle: 'Ayuda, seguimiento y comunidad',
          view_list: 'Ver lista',
          view_map: 'Ver mapa',
          tabs: {
            active: 'Activos',
            in_progress: 'En proceso',
            finished: 'Finalizados',
            mine: 'Mis rescates',
          },
        },

        active: {
          loading: 'Cargando rescates activos...',
          empty_title: 'No hay rescates pendientes',
          empty_subtitle: 'Por ahora no hay reportes activos. Buena señal para los animalitos.',
          empty_subtitle_list: 'Por ahora no hay reportes activos. Buena señal para los animalitos.',
          card_title: 'Rescate #{{index}}',
          anonymous_user: 'Usuario anónimo',
          contact_both: 'WhatsApp y correo disponibles',
          contact_whatsapp: 'WhatsApp disponible',
          contact_email: 'Correo disponible',
          contact_none: 'Sin contacto directo publicado',
          help_now: 'Ayudar ahora',
          cant_help: 'No puedo',
          needs_help: 'Necesita ayuda',
          publication: 'Publicación',
          no_description: 'Sin descripción',
          details: 'Detalles',
          distance_text: '{{distance}} km de distancia',
          how_to_get_there: 'Cómo llegar',
          calculating_route: 'Calculando ruta...',
          route_unavailable_title: 'Ruta no disponible',
          route_unavailable_message: 'No se pudo calcular la ruta en este momento.',
          whatsapp_message:
            'Hola, vi tu publicación de rescate en ANIMA. Quiero ayudar con este caso: {{desc}}',
          default_case: 'Rescate animal',
          whatsapp_error: 'No se pudo abrir WhatsApp.',
          email_subject: 'Ayuda para rescate en ANIMA',
          email_body:
            'Hola, vi tu publicación de rescate y quiero ayudar. Caso: {{desc}}',
          email_error: 'No se pudo abrir el correo.',
          email_button: 'Correo',
          no_location: 'No hay ubicación disponible',
          google_maps_error: 'No se pudo abrir Google Maps.',
          login_required_title: 'Necesitas iniciar sesión',
          login_required_message: 'Para aceptar un rescate debes iniciar sesión.',
          volunteer: 'Voluntario',
          creator_notified: 'Tu rescate fue aceptado por {{name}}.',
          accepted_title: 'Rescate aceptado',
          accepted_message:
            'Gracias por ayudar 💙\n\nLa persona que publicó el rescate ya podrá ver que alguien lo aceptó.',
          accept_error: 'No se pudo aceptar el rescate.',
          reject_title: 'Entendido',
          reject_message: 'Ese rescate ya no aparecerá en tu lista por ahora.',
          sheet_title_zero: 'No hay rescates activos',
          sheet_title_one: '1 rescate activo',
          sheet_title_other: '{{count}} rescates activos',
          transport: {
            car: 'Auto',
            walk: 'Caminar',
            bike: 'Bici',
            motorcycle: 'Moto',
          },
        },

        progress: {
          loading: 'Cargando rescates en proceso...',
          login_title: 'Debes iniciar sesión',
          login_message: 'Inicia sesión para ver tus rescates en proceso.',
          card_title: 'Rescate #{{index}}',
          status: 'En proceso',
          started: 'Iniciado',
          reported_by: 'Reportado por',
          has_contact: 'Tiene contacto disponible',
          no_contact: 'No tiene contacto disponible',
          photo_added: 'Foto añadida',
          uploading: 'Subiendo...',
          change_photo: 'Cambiar foto',
          add_photo: 'Añadir foto',
          finish_rescue: 'Finalizar rescate',
          uploading_progress: 'Subiendo foto... {{progress}}%',
          need_photo_warning: 'Debes añadir una foto antes de finalizar el rescate.',
          empty_title: 'No tienes rescates en proceso',
          empty_subtitle: 'Cuando aceptes un rescate, aparecerá aquí.',
          photo_upload_failed: 'No se pudo subir la foto.',
          camera_permission_needed: 'Debes permitir el acceso a la cámara.',
          gallery_permission_needed: 'Debes permitir el acceso a la galería.',
          photo_saved_title: 'Foto guardada',
          photo_saved_message: 'La foto se guardó correctamente.',
          photo_save_error: 'No se pudo guardar la foto.',
          photo_options_title: 'Añadir foto',
          photo_options_message: 'Elige cómo quieres añadir la foto.',
          take_photo: 'Tomar foto',
          choose_gallery: 'Elegir de galería',
          final_comment_title: 'Comentario final',
          final_comment_subtitle: 'Puedes añadir un comentario final sobre el rescate.',
          final_comment_placeholder: 'Escribe un comentario final...',
          finish_button: 'Finalizar',
          finish_contact_hint: '\n\nLa persona de contacto podrá ver que el rescate fue finalizado.',
          finished_title: 'Rescate finalizado',
          finished_message: 'El rescate se finalizó correctamente.',
          finish_error: 'No se pudo finalizar el rescate.',
          photo_required_title: 'Foto obligatoria',
          photo_required_message: 'Debes añadir una foto antes de finalizar el rescate.',
          confirm_finish_title: 'Finalizar rescate',
          confirm_finish_message: '¿Cómo quieres finalizar este rescate?',
          finish_without_comment: 'Finalizar sin comentario',
          add_comment: 'Añadir comentario',
        },

        finished: {
          loading: 'Cargando rescates finalizados...',
          stats: {
            successful: 'Exitosos',
            average: 'Promedio',
            with_photo: 'Con foto',
            with_comment: 'Con comentario',
          },
          card_title: 'Rescate #{{index}}',
          status: 'Finalizado',
          finished_at: 'Finalizado',
          rescuer: 'Rescatista',
          volunteer: 'Voluntario',
          duration: 'Duración',
          photo_tag: 'Foto',
          comment_tag: 'Comentario',
          details_button: 'Detalles',
          empty_title: 'No hay rescates finalizados',
          empty_subtitle: 'Cuando se finalicen rescates, aparecerán aquí.',
          modal_title: 'Detalles del rescate',
          description: 'Descripción',
          information: 'Información',
          reported_by: 'Reportado por',
          anonymous: 'Usuario anónimo',
          finished_date: 'Fecha de finalización',
          photo: 'Foto',
          final_comment: 'Comentario final',
          share_title: 'Rescate finalizado',
          share_footer: 'Compartido desde ANIMA',
          share_modal_title: 'Compartir rescate',
          share_button: 'Compartir',
          share_error: 'No se pudo compartir el rescate.',
        },

        mine: {
          loading: 'Cargando mis rescates...',
          login_title: 'Debes iniciar sesión',
          login_message: 'Inicia sesión para ver tus rescates.',
          stats: {
            total: 'Total',
            helped: 'Ayudados',
            reported: 'Reportados',
            finished: 'Finalizados',
          },
          status_completed: 'Finalizado',
          status_in_progress: 'En proceso',
          status_pending: 'Pendiente',
          i_helped: 'Yo ayudé en este rescate',
          i_reported: 'Yo reporté este rescate',
          duration: 'Duración',
          photo_tag: 'Foto',
          comment_tag: 'Comentario',
          view_button: 'Ver',
          empty_title: 'No tienes rescates',
          empty_subtitle: 'Tus rescates reportados o ayudados aparecerán aquí.',
          modal_title: 'Detalle de mi rescate',
          description: 'Descripción',
          participation: 'Participación',
          state: 'Estado',
          reported_by: 'Reportado por',
          anonymous: 'Usuario anónimo',
          rescuer: 'Rescatista',
          photo: 'Foto',
          final_comment: 'Comentario final',
          share_helper_title: 'Yo ayudé en este rescate',
          share_reporter_title: 'Yo reporté este rescate',
          share_footer: 'Compartido desde ANIMA',
          share_modal_title: 'Compartir mi rescate',
          share_button: 'Compartir',
        },

        report: {
          title: 'Reportar rescate',
          header_subtitle: 'Ubica y describe la situación',
          loading_location: 'Obteniendo tu ubicación...',
          loading_location_hint: 'Esto puede tardar unos segundos',
          loading_location_subtitle: 'Obteniendo ubicación...',
          map_error_title: 'No se pudo cargar el mapa',
          map_error_subtitle: 'No se pudo cargar el mapa',
          discard_title: 'Descartar reporte',
          discard_message: '¿Seguro que quieres salir? Se perderá la información escrita.',
          location_denied_short: 'Permisos de ubicación denegados',
          location_error_short: 'No se pudo obtener la ubicación',
          location_unavailable_title: 'Ubicación no disponible',
          location_unavailable_message:
            'No se dio permiso de ubicación. Se mostrará un mapa general para que ubiques el rescate manualmente.',
          approx_location_title: 'Ubicación aproximada',
          approx_location_message:
            'No se pudo obtener tu ubicación exacta. Igual puedes mover el mapa al lugar correcto.',
          approx_location_short: 'Ubicación aproximada, mueve el mapa',
          map_marker_title: 'Ubicación del rescate',
          map_marker_desc: 'Mueve el mapa para ajustar el lugar exacto',
          map_approx_hint: 'Ubicación aproximada. Mueve el mapa al punto correcto.',
          description_label: 'Describe la situación *',
          description_placeholder: 'Ej: Perrito herido, está solo y parece asustado...',
          characters: 'caracteres',
          whatsapp_label: 'WhatsApp (opcional)',
          whatsapp_placeholder: 'Ej: 72233445',
          whatsapp_help:
            'Si es número de Bolivia, escribe solo los 8 dígitos. ANIMA lo guardará con código de país.',
          whatsapp_saved_as: 'Se guardará como:',
          invalid_number: 'Número no válido',
          email_label: 'Correo (opcional)',
          email_placeholder: 'Ej: correo@ejemplo.com',
          optional_contact_info:
            'El WhatsApp y el correo son opcionales. Si no quieres compartirlos, igual puedes publicar el rescate con solo la descripción.',
          publish_button: 'Publicar rescate',
          publishing: 'Publicando...',
          clear_form: 'Limpiar formulario',
          clear_title: 'Limpiar formulario',
          clear_message: '¿Seguro que quieres borrar lo escrito?',
          guest_user: 'Usuario invitado',
          success_title: 'Rescate publicado',
          success_message:
            'Tu rescate ya fue publicado.\n\nPor favor espera unos minutos a que alguien acepte el rescate o se comunique contigo.',
          view_rescues: 'Ver rescates',
          publish_another: 'Publicar otro',
          publish_error_message:
            'No se pudo publicar el rescate. Revisa tu internet e intenta otra vez.',
          refresh_location_error_title: 'No se pudo actualizar',
          refresh_location_error_message: 'No se pudo obtener tu ubicación actual.',
          validation_missing_desc_title: 'Falta descripción',
          validation_missing_desc_message: 'Escribe qué está pasando con el animalito.',
          validation_short_desc_title: 'Descripción muy corta',
          validation_short_desc_message:
            'Pon un poquito más de detalle para que puedan ayudar mejor.',
          validation_location_not_ready_title: 'Ubicación no lista',
          validation_location_not_ready_message:
            'Espera un momento o mueve el mapa manualmente.',
          validation_whatsapp_title: 'WhatsApp no válido',
          validation_whatsapp_numbers: 'Escribe solo números en el WhatsApp.',
          validation_whatsapp_message:
            'Escribe un número correcto. Puedes poner 8 dígitos si es de Bolivia, o el número completo con código de país.',
          validation_email_title: 'Correo no válido',
          validation_email_message: 'Revisa el correo que escribiste.',
        },
      },

      adiestramiento: {
        loading: 'Preparando todo para tu mascota...',
        tipsTitle: 'Consejos de convivencia para tu {{tipo}}',
        tutorialsTitle: '📚 Tutoriales de adiestramiento',
        footerTip:
          '🎯 Recuerda: la paciencia y el refuerzo positivo son clave para un buen adiestramiento.',
        unknownSpeciesMessage:
          '⚠️ No se pudo identificar la especie "{{especie}}". Mostrando consejos generales.',

        alerts: {
          noPetProfileFound: 'No se encontró un perfil de mascota.',
          noPetTitle: 'Sin Mascota',
          noPetMessage: 'Registra una mascota para ver los consejos.',
          loadError: 'No se pudo cargar la información.',
          noPetProfileToShow: 'No hay perfil de mascota para mostrar.',
        },

        perro: {
          consejos: {
            p1: {
              title: 'El poder del refuerzo positivo',
              description:
                'Premia cada buen comportamiento con golosinas o elogios. Esto crea una asociación positiva y acelera el aprendizaje mucho más que el castigo.',
            },
            p2: {
              title: 'Entrenamiento en jaula/transportín',
              description:
                'Haz del transportín un lugar seguro y feliz, no un castigo. Aliméntalo dentro, pon sus juguetes favoritos. Será su refugio y facilitará los viajes.',
            },
            p3: {
              title: 'Manejo de la masticación',
              description:
                'Los cachorros exploran con la boca. Ofrécele juguetes mordedores adecuados y redirige su atención a ellos si muerde algo indebido.',
            },
            p4: {
              title: 'La socialización es clave',
              description:
                'Desde cachorro, expón a tu perro a diferentes personas y perros de forma segura. Un perro bien socializado es un perro feliz y equilibrado.',
            },
            p5: {
              title: 'Paseos de calidad',
              description:
                'Un paseo no es solo para ir al baño. Permítele olfatear y explorar. Es su forma de leer las "noticias" del barrio y lo estimula mentalmente.',
            },
          },

          tutoriales: {
            tp1: {
              title: 'Sentarse ("sit")',
              pro_tip:
                'Usa premios pequeños y sabrosos. Mantén las sesiones cortas (2-5 min) y siempre termina con una nota positiva.',
              steps: [
                'Sostén un premio cerca de su nariz.',
                'Mueve tu mano hacia arriba, por encima de su cabeza. Su cabeza seguirá el premio y su trasero bajará.',
                'Cuando se siente, di "sienta" o "sit" y dale el premio y muchos elogios.',
                'Repite varias veces. ¡La consistencia es clave!',
              ],
            },
            tp2: {
              title: 'Dar la pata ("paw")',
              pro_tip:
                'Algunos perros responden mejor a un gesto que a la voz al principio. Combina ambos para un mejor resultado.',
              steps: [
                'Pídele que se siente. Muestra un premio en tu mano cerrada.',
                'Espera a que, por curiosidad, te toque la mano con su pata.',
                'En el momento que lo haga, di "la pata" y abre la mano para darle el premio.',
                'Practica hasta que levante la pata solo con la orden verbal.',
              ],
            },
            tp3: {
              title: 'Echarse ("échate" / "down")',
              pro_tip:
                'Nunca fuerces a tu perro a echarse. Haz que sea su idea. Si no funciona, inténtalo más tarde.',
              steps: [
                'Primero, pídele que se siente.',
                'Sostén un premio cerca de su nariz y baja lentamente tu mano hacia el suelo, entre sus patas.',
                'Su cabeza lo seguirá y se echará para alcanzarlo. Di "échate" en cuanto lo haga y dale el premio.',
                '¡Mucha paciencia y positividad!',
              ],
            },
            tp4: {
              title: 'Dejarlo ("deja eso")',
              pro_tip:
                'Este comando puede salvar la vida de tu perro. Practícalo con objetos de bajo valor primero, antes de pasar a comida o tentaciones reales.',
              steps: [
                'Coloca un premio poco interesante en el suelo y cúbrelo con tu mano. Di "deja eso".',
                'Tu perro intentará tomarlo. Ignóralo. Cuando se rinda y se aleje, dale un premio mucho mejor de tu otra mano.',
                'Repite hasta que al oír "deja eso", ignore el objeto del suelo y te mire a ti esperando el premio bueno.',
              ],
            },
            tp5: {
              title: 'Venir cuando lo llamas ("ven")',
              pro_tip:
                'Nunca llames a tu perro para regañarlo. El comando "ven" siempre debe tener una consecuencia positiva.',
              steps: [
                'Empieza en un lugar cerrado y seguro. Aléjate unos pasos de tu perro.',
                'Di "ven" con voz alegre y da palmadas. Cuando venga hacia ti, dale muchos elogios y premios.',
                'Practica en diferentes lugares, aumentando gradualmente la distancia.',
                'Solo practica al aire libre cuando esté bien entrenado en casa.',
              ],
            },
          },
        },

        gato: {
          consejos: {
            g1: {
              title: 'Entiende su lenguaje corporal',
              description:
                'Una cola erizada como un cepillo significa miedo. Un parpadeo lento es un beso de gato. Aprender su idioma fortalecerá vuestro vínculo.',
            },
            g2: {
              title: 'El arenero perfecto',
              description:
                'La regla de oro: un arenero por gato, más uno extra. Mantenlos impecablemente limpios y en lugares tranquilos. A nadie le gusta un baño sucio.',
            },
            g3: {
              title: 'El arte de las caricias',
              description:
                'A la mayoría de los gatos les encantan las caricias en las mejillas y debajo de la barbilla. Evita la barriga y la cola; suelen ser zonas prohibidas.',
            },
            g4: {
              title: 'Enriquecimiento ambiental',
              description:
                'Un gato de interior necesita estímulos. Proporciónale rascadores verticales, lugares altos donde trepar y ventanas para observar el exterior.',
            },
            g5: {
              title: 'El juego es caza',
              description:
                'Usa juguetes como varitas con plumas para simular la caza. Permítele "atrapar" a su presa al final para que el juego sea satisfactorio.',
            },
            g6: {
              title: 'Respeta sus espacios',
              description:
                'Los gatos necesitan lugares altos y escondites donde sentirse seguros. No los fuerces a salir de sus refugios, déjalos venir a ti cuando estén listos.',
            },
          },

          tutoriales: {
            tg1: {
              title: 'Tocar un objetivo ("target")',
              pro_tip:
                'El "targeting" es la base de casi todo el adiestramiento felino. ¡Domina esto y podrás enseñar casi cualquier cosa!',
              steps: [
                'Usa un objeto como un palito o tu dedo (el "target"). Acércalo a tu gato.',
                'Por curiosidad, lo tocará con la nariz. Justo cuando lo haga, di "¡sí!" y dale un premio.',
                'Repite, moviendo el target a diferentes lugares para que tenga que moverse para tocarlo.',
                'Añade la palabra "toca" justo antes de presentar el target.',
              ],
            },
            tg2: {
              title: 'Chocar los cinco',
              pro_tip:
                'Si tu gato no levanta la pata, prueba a tocarle suavemente la pata con tu dedo para animarle a levantarla.',
              steps: [
                'Sostén un premio en tu mano cerrada, un poco por encima de su cabeza.',
                'Cuando levante una pata para tratar de alcanzarlo, di "¡choca!" y dale el premio.',
                'Practica hasta que levante la pata solo con escuchar la palabra.',
                'Luego, presenta tu mano abierta y recompénsalo solo cuando su pata toque tu mano.',
              ],
            },
            tg3: {
              title: 'Ir a su transportín',
              pro_tip:
                'Haz que el transportín sea un mueble más de la casa, siempre abierto y con una manta cómoda dentro. Así no lo asociará solo con el veterinario.',
              steps: [
                'Usa el "targeting" (del primer tutorial) para guiarlo a tocar el interior del transportín.',
                'Recompensa cada vez que se acerque o entre voluntariamente.',
                'Una vez que entre con confianza, empieza a cerrar la puerta por 1 segundo, premia y ábrela.',
                'Aumenta gradualmente el tiempo con la puerta cerrada. ¡Adiós estrés en los viajes!',
              ],
            },
            tg4: {
              title: 'Sentarse ("sit")',
              pro_tip:
                'Los gatos tienen un periodo de atención corto. Si se frustra o se va, es hora de terminar la sesión.',
              steps: [
                'Sostén un premio sabroso justo encima de la cabeza de tu gato.',
                'Sube lentamente el premio un poco hacia atrás. Para mantener el contacto visual, se sentará.',
                'En el momento exacto en que su trasero toque el suelo, di "sit" y dale el premio.',
                '¡Sesiones muy cortas (1-2 minutos) y divertidas son el secreto!',
              ],
            },
            tg5: {
              title: 'Venir cuando lo llamas',
              pro_tip:
                'Usa un sonido específico (como un chasquido o silbido) además de su nombre. Los gatos responden mejor a sonidos agudos.',
              steps: [
                'Empieza cuando tu gato esté relajado y cerca de ti.',
                'Di su nombre y haz el sonido que elegiste. Cuando te mire, dale un premio.',
                'Repite desde distancias cortas, siempre premiando cuando venga.',
                'Nunca uses este comando para algo negativo, siempre debe ser una experiencia positiva.',
              ],
            },
          },
        },
      },
      chatbot: {
        you: 'Tú',
        clearChatTitle: '¿Limpiar chat?',
        clearChatMessage: 'Se borrará el historial guardado en este celular.',
        clearChatConfirm: 'Sí, borrar',
        restartMessage: 'Listo 😊 Empecemos de nuevo. ¿Qué le pasa a tu mascota? 🐾',
        welcomeDogCat: '¡Hola! 🐾 Soy AnimBot. Cuéntame qué le pasa a tu perrito o gatito 😺',
        welcomePet: '¡Hola! 🐾 Soy AnimBot. Cuéntame qué le pasa a tu mascota 😺',
        noResponse: 'No recibí respuesta 😿',
        networkError: 'No pude conectarme al servidor 😿\n\n✅ Revisa: misma WiFi, IP correcta, backend prendido y firewall.',
        queryError: 'Error en la consulta 😿',
        loadingChat: 'Cargando chat…',
        placeholder: 'Escribe un mensaje…'
      },

      registroMascota: {
        subtitle: 'Un último paso para empezar a cuidar de tu compañero.',
        speciesQuestion: '¿Es un perro o un gato?',
        species: {
          dog: 'Perro',
          cat: 'Gato'
        },
        name: 'Nombre de tu mascota',
        namePlaceholder: 'Ej.: Rocky, Luna…',
        breed: 'Raza (opcional)',
        breedPlaceholder: 'Ej.: Pug, Siamés…',
        birthDate: 'Fecha de nacimiento',
        birthDatePlaceholder: 'Selecciona una fecha',
        gender: 'Género',
        genderPlaceholder: 'Selecciona su género…',
        genderMale: 'Macho',
        genderFemale: 'Hembra',
        collarTitle: 'Vincular collar (opcional)',
        collarPlaceholder: 'Ingresa ID del collar',
        collarInfo: 'Si no tienes un collar ahora, puedes vincularlo más adelante.',
        submit: 'Finalizar registro',
        alerts: {
          incompleteFieldsTitle: 'Campos incompletos',
          incompleteFieldsMessage: 'Por favor, completa los campos obligatorios.',
          registerSuccessTitle: 'Registro completado',
          registerSuccessMessage: 'La mascota {{nombre}} fue registrada correctamente en ANIMA.\n\nPuede continuar para ingresar al sistema.',
          continue: 'Continuar',
          registerErrorTitle: 'Error de registro',
          registerErrorMessage: 'No se pudo registrar la mascota.'
        }
      },
      agregarMascota: {
        subtitle: 'Completa el perfil de tu nueva mascota.',
        speciesQuestion: '¿Es un perro o un gato?',
        species: {
          dog: 'Perro',
          cat: 'Gato'
        },
        name: 'Nombre de tu mascota',
        namePlaceholder: 'Ej.: Rocky, Luna…',
        breed: 'Raza (opcional)',
        breedPlaceholder: 'Ej.: Pug, Siamés…',
        birthDate: 'Fecha de nacimiento',
        birthDatePlaceholder: 'Selecciona una fecha',
        gender: 'Género',
        genderPlaceholder: 'Selecciona su género…',
        genderMale: 'Macho',
        genderFemale: 'Hembra',
        collarTitle: 'Vincular collar (opcional)',
        collarPlaceholder: 'Ej.: ANIMA-ABC123',
        collarHint: 'Si ingresas un código, debe existir y haber sido asignado por una clínica. Si no tienes un collar ahora, puedes vincularlo más adelante.',
        submit: 'Añadir mascota',
        alerts: {
          requiredFieldTitle: 'Campo obligatorio',
          nameRequired: 'Debes ingresar el nombre de la mascota.',
          speciesRequired: 'Debes seleccionar la especie.',
          birthDateRequired: 'Debes seleccionar la fecha de nacimiento.',
          genderRequired: 'Debes seleccionar el género.',
          addedTitle: 'Mascota añadida',
          addedMessage: '¡Listo! {{nombre}} fue agregada correctamente a ANIMA.',
          accept: 'Aceptar',
          registerErrorTitle: 'Error de registro',
          registerErrorMessage: 'No se pudo registrar la mascota.'
        }
      },

      editarMascota: {
        defaultPetName: 'tu mascota',
        thisPet: 'esta mascota',
        species: 'Especie',
        speciesDog: 'Perro',
        speciesCat: 'Gato',
        name: 'Nombre',
        namePlaceholder: 'Nombre de la mascota',
        breed: 'Raza (opcional)',
        breedPlaceholder: 'Raza',
        gender: 'Género',
        genderMale: 'Macho',
        genderFemale: 'Hembra',
        birthDate: 'Fecha de nacimiento',
        collarId: 'Identificador del collar (opcional)',
        collarPlaceholder: 'Ej.: ANIMA-ABC123',
        collarHint: 'Si escribes un código, debe existir y haber sido asignado por una clínica.',
        additionalNotes: 'Notas adicionales',
        additionalNotesPlaceholder: 'Alergias, comportamiento, etc.',
        saveChanges: 'Guardar cambios',
        deletePet: 'Eliminar mascota',
        alerts: {
          permissionRequiredTitle: 'Permiso requerido',
          permissionRequiredMessage: 'Necesitas permitir acceso a tu galería para cambiar la foto.',
          imageSelectError: 'No se pudo seleccionar la imagen.',
          requiredFieldTitle: 'Campo obligatorio',
          nameRequired: 'Debes ingresar el nombre de la mascota.',
          speciesRequired: 'Debes seleccionar la especie.',
          birthDateRequired: 'Debes seleccionar la fecha de nacimiento.',
          genderRequired: 'Debes seleccionar el género.',
          savedTitle: 'Cambios guardados ✅',
          savedMessage: 'El perfil de {{nombre}} se actualizó correctamente.',
          accept: 'Aceptar',
          updateErrorMessage: 'No se pudo actualizar la mascota.',
          deleteTitle: 'Eliminar mascota',
          deleteMessage: '¿Estás segura de eliminar a {{nombre}}?\n\nEsta acción no se puede deshacer.',
          deletedTitle: 'Mascota eliminada ✅',
          deletedMessage: 'El registro fue eliminado correctamente.'
        }
      },

      editarUsuario: {
        name: 'Nombre',
        namePlaceholder: 'Tu nombre',
        lastName: 'Apellido',
        lastNamePlaceholder: 'Tu apellido',
        email: 'Email',
        emailPlaceholder: 'Email',
        phone: 'Teléfono',
        phonePlaceholder: 'Teléfono',
        saveChanges: 'Guardar cambios',
        alerts: {
          emailRequired: 'El correo electrónico es obligatorio.',
          updatedProfile: 'Tu perfil ha sido actualizado.',
          updateError: 'No se pudo actualizar tu perfil.'
        }
      },
      perfil: {
        errors: {
          loadData: 'No se pudieron cargar los datos. Por favor, intenta de nuevo.'
        },
        retry: 'Reintentar',
        loadingProfiles: 'Cargando perfiles...',
        userSectionTitle: 'Mi perfil',
        petsSectionTitle: 'Mis mascotas',
        fullName: 'Nombre completo',
        email: 'Email',
        phone: 'Teléfono',
        petSpecies: 'Especie',
        petBirthDate: 'Fecha de nacimiento',
        petGender: 'Género',
        petCollarLinked: 'Collar vinculado',
        petNotes: 'Notas',
        noPetsYet: 'Aún no tienes mascotas registradas.',
        noNotes: 'Sin notas.',
        notSpecified: 'No especificado',
        notLinked: 'No vinculado',
        species: {
          dog: 'Perro',
          cat: 'Gato'
        }
      },
      collar: {
        loading: {
          connecting: 'Conectando con el collar...'
        },
        labels: {
          wellness: 'Bienestar',
          last_update: 'Última actualización'
        },
        metrics: {
          body_temperature: 'Temperatura corporal',
          activity_estimated: 'Actividad (estimada)',
          environment_temperature: 'Temperatura del ambiente',
          body_vs_environment_difference: 'Diferencia corporal vs ambiente'
        },
        sections: {
          temperature_interpretation: 'Interpretación de temperatura',
          temperature_tip: 'Consejo: si algo no cuadra, repite y mira el historial.',
          activity_interpretation: 'Interpretación de actividad'
        },
        actions: {
          charts: 'Gráficos',
          gps_location: 'Ubicación GPS',
          history: 'Historial',
          system_info: 'Info Sistema'
        },
        alerts: {
          firebase_error: 'Error de conexión con Firebase'
        },
        environment: {
          advice: {
            default: 'Agua disponible y ambiente cómodo.',
            hot: 'Calor: sombra y agua.',
            warm: 'Templado: hidrata.',
            cool: 'Fresco: normal.',
            cold: 'Frío: abrigo si tiembla.'
          }
        },
        behavior: {
          states: {
            resting: 'En reposo',
            calm: 'Tranquilo',
            active: 'Activo',
            very_active: 'Muy activo',
            restless: 'Inquieto',
            very_upset: 'Muy alterado'
          },
          descriptions: {
            resting: 'Poca actividad detectada.',
            calm: 'Actividad baja y normal.',
            active: 'Actividad moderada.',
            very_active: 'Actividad alta.',
            restless: 'Actividad muy alta.',
            very_upset: 'Actividad extremadamente alta.'
          },
          tips: {
            resting: 'Normal si está descansando.',
            calm: 'Sin acciones por ahora.',
            active: 'Bien. Agua si hace calor.',
            very_active: 'Si no es juego, revisa estímulos.',
            restless: 'Reduce ruido y observa 5–10 min.',
            very_upset: 'Si persiste o hay síntomas, consulta.'
          }
        },
        thermal: {
          states: {
            evaluating: 'Evaluando...',
            low: 'Baja',
            a_bit_low: 'Algo baja',
            normal: 'Normal',
            a_bit_high: 'Algo alta',
            high: 'Alta',
            very_high: 'Muy alta'
          },
          descriptions: {
            reading: 'Leyendo temperatura...',
            low: 'Lectura baja. Abriga y repite medición.',
            a_bit_low: 'Un poco baja. Repite en 10–15 min.',
            normal: 'En rango normal. Sigue monitoreo.',
            a_bit_high: 'Un poco alta. Descanso + agua; repite.',
            high: 'Alta. Lugar fresco y confirma lectura.',
            very_high: 'Muy alta. Enfría el ambiente y consulta.'
          },
          comfort: {
            very_similar: 'Ambiente similar al cuerpo.',
            slight_difference: 'Diferencia leve.',
            noticeable_difference: 'Diferencia notable.',
            big_difference: 'Diferencia grande: revisa comodidad.'
          }
        },
        wellness: {
          states: {
            attention: 'Atención',
            monitoring: 'Monitoreo',
            slight_variation: 'Leve variación',
            stable: 'Estable'
          },
          recommendations: {
            attention: 'Confirma lectura y observa síntomas. Si sigue, consulta.',
            monitoring: 'Descanso, agua y menos estímulos. Repite en 10–15 min.',
            slight_variation: 'Mantén hidratación y revisa historial si se repite.',
            stable: 'Todo estable. Continúa con monitoreo normal.'
          }
        },
        location: {
          gps_not_available: 'GPS no disponible',
          gps_active: 'GPS activo',
          no_signal: 'Sin señal',
          no_gps_signal: 'Sin señal GPS',
          active: 'Activo',
          no_signal_short: 'Sin señal'
        },
        system_info: {
          title: 'Información del sistema',
          auto_save: 'Guardado automático',
          active: 'Activo',
          inactive: 'Inactivo',
          saved_by_date: 'Guardado por fecha en Firebase.',
          real_time_reading: 'Lectura en tiempo real.',
          last_update: 'Última actualización',
          saved_data: 'Se guarda: temperatura, actividad y GPS.',
          note: 'Nota: el collar es orientativo. Para diagnóstico, veterinario.',
          understood: 'Entendido'
        },
        backup: {
          title: 'Respaldo automático de lecturas',
          line1: 'Se guarda cada lectura por fecha (YYYY-MM-DD).',
          line2: 'Incluye temperatura, actividad y GPS.',
          line3: 'Recomendación: mira el historial si un valor se repite.'
        }
      },
      collarLocation: {
        loading: {
          getting_gps_location: 'Obteniendo ubicación GPS...'
        },
        status: {
          searching_gps: 'Buscando GPS...'
        },
        sections: {
          gps_status: 'Estado GPS',
          estimated_location: 'Ubicación estimada',
          data: 'Datos'
        },
        labels: {
          updated: 'Actualizado',
          from_home: 'desde casa',
          latitude: 'Latitud',
          longitude: 'Longitud'
        },
        actions: {
          google_maps: 'Google Maps',
          coordinates: 'Coordenadas'
        },
        metrics: {
          distance_from_home: 'Distancia desde casa',
          distance_help: 'Ayuda a saber si está cerca o lejos.',
          reference_home: 'Referencia (Casa)',
          active: 'Activa',
          can_be_configured_later: 'Se podrá configurar después.'
        },
        zone: {
          location_not_available: 'Ubicación no disponible',
          at_home: 'En casa',
          near_home: 'Cerca de casa',
          in_neighborhood: 'En el vecindario',
          in_city: 'En la ciudad',
          far_from_home: 'Lejos de casa'
        },
        tips: {
          active: 'Tip: si ves un salto raro, actualiza y mira si se repite.',
          inactive: 'Tip: llévalo a un lugar abierto (sin techo) y vuelve a intentar.'
        },
        errors: {
          load_location: 'No se pudo cargar la ubicación.',
          connection: 'Error de conexión.',
          open_google_maps: 'No se pudo abrir Google Maps'
        },
        alerts: {
          gps_coordinates_title: 'Coordenadas GPS'
        },
        map: {
          pet_title: '🐕 Mascota',
          home_title: '🏠 Casa',
          reference_point: 'Punto de referencia'
        }
      },
      collarHistory: {
        loading: 'Cargando historial...',
        pet: {
          default_name: 'Mi mascota',
          collar: 'Collar'
        },
        alerts: {
          load_error: 'No se pudieron cargar los datos del historial',
          no_data_title: 'Sin datos',
          no_data_message: 'No hay datos para generar el reporte',
          ready_title: 'Listo',
          report_generated: 'Reporte generado',
          report_error: 'No se pudo generar el reporte'
        },
        filters: {
          title: 'Filtrar por fecha',
          from: 'Desde',
          to: 'Hasta',
          search: 'Buscar',
          searching: 'Buscando...'
        },
        quick: {
          today: 'Hoy',
          yesterday: 'Ayer',
          seven_days: '7 días',
          thirty_days: '30 días'
        },
        summary: {
          title: 'Resumen',
          records: 'registros',
          avg_temp: '🌡️ Temp. promedio',
          max_temp: '🔺 Temp. máxima',
          min_temp: '🔻 Temp. mínima'
        },
        reports: {
          generating: 'Generando...',
          table: '📄 Reporte (tabla)',
          charts: '📈 Reporte (gráf.)'
        },
        records: {
          title: 'Registros',
          found: 'encontrados',
          showing_prefix: 'Mostrando',
          showing_middle: 'de',
          show_more_hint: 'Usa “Ver más”.',
          records_suffix: 'registros.'
        },
        actions: {
          show_more: 'Ver más'
        },
        empty: 'No hay registros en este rango. Prueba “7 días” o “30 días”.',
        item: {
          sound_badge: '🔊',
          body_temperature: '🌡️',
          body: 'Corporal',
          gps_available: '📍 GPS',
          gps_unavailable: '📍 —',
          available: 'Disponible',
          no_signal: 'Sin señal',
          time_badge: '🕒',
          time: 'Hora'
        }
      },
      collarGraphs: {
        loading: 'Cargando gráficos...',
        alerts: {
          load_history_error: 'No se pudo cargar el historial.',
          connection_error: 'Error de conexión.'
        },
        empty: {
          no_data_yet: 'Aún no hay datos.',
          no_records_available: 'No hay registros disponibles'
        },
        stats: {
          max: 'Máx',
          min: 'Mín',
          avg: 'Prom'
        },
        connection: {
          connected: 'Conectado (lecturas en tiempo real)',
          disconnected: 'Sin conexión (no se guardan lecturas)',
          offline_prefix: 'Sin conexión. Última lectura:',
          waiting_readings: 'Sin conexión. Esperando lecturas...',
          waiting_readings_short: 'Esperando lecturas...',
          connected_tip_placeholder: 'Cuando el collar se conecte, aquí verás recomendaciones según lecturas reales.',
          no_records_offline: 'Sin conexión. No se generan registros para evitar datos falsos.'
        },
        sections: {
          collar_status: 'Estado del collar',
          quick_tips: 'Consejos rápidos',
          temperature: 'Temperatura',
          activity: 'Actividad',
          swipe_hint: 'Desliza para cambiar de gráfico.',
          summary: 'Resumen',
          detailed_records: 'Registros detallados'
        },
        charts: {
          body_temperature: 'Temperatura corporal',
          environment_temperature: 'Temperatura del ambiente',
          body_vs_environment_difference: 'Diferencia corporal vs ambiente',
          activity_by_sound: 'Nivel de actividad por sonido'
        },
        summary: {
          avg_temp: 'Temp. prom.',
          avg_activity: 'Actividad prom.'
        },
        records: {
          body_temp: '🌡️',
          env_temp: '🏠',
          sound: '🔊'
        },
        tips: {
          temperature: {
            low: 'Puede estar baja: abrigo ligero y vuelve a medir en 10–15 min.',
            stable: 'Se ve estable. Mantén agua y revisa el historial.',
            a_bit_high: 'Algo elevada: descanso + agua y vuelve a medir en 10–15 min.',
            high: 'Elevada: lugar fresco, sin ejercicio. Si hay síntomas, consulta.',
            very_high: 'Muy elevada: lugar fresco + agua. Si persiste o hay síntomas, consulta.'
          },
          activity: {
            rest: 'Normal en reposo.',
            normal_high: 'Actividad normal/alta.',
            high: 'Si se mantiene alto, revisa estrés/ruido o molestias.'
          }
        }
      },
      collarAlerts: {
        title: 'Alertas del Collar',
        empty: 'No hay alertas registradas. Tu mascota está bien.',
        labels: {
          temperature: '🌡️',
          pulse: '💓',
          date: '📅'
        },
        alerts: {
          load_error_web: 'Error al cargar alertas',
          load_error_native: 'No se pudieron cargar las alertas.'
        }
      },
      collarNotifications: {
        title_critical: 'Alerta crítica del collar',
        title_default: 'Alerta del collar',

        body_temp_low: 'La temperatura corporal está muy baja ({{value}} °C). Revisa a tu mascota ahora.',
        body_temp_high: 'La temperatura corporal está muy alta ({{value}} °C). Revisa a tu mascota ahora.',
        body_sound_high: 'Se detectó actividad o malestar muy alto ({{value}}%). Revisa a tu mascota ahora.',
        body_default: 'Se detectó una condición crítica.',

        message_temp_low: 'Se detectó temperatura corporal muy baja: {{value}} °C',
        message_temp_high: 'Se detectó temperatura corporal muy alta: {{value}} °C',
        message_sound_high: 'Se detectó actividad o malestar muy alto: {{value}}%',
        message_default: 'Se detectó una condición crítica.',

        labels: {
          pet_temperature: 'Temp. mascota',
          environment_temperature: 'Temp. ambiente',
          activity_sound: 'Actividad / sonido',
        }
      }
    },
  },

  //english 
  en: {
    translation: {
      settings: {
        title: 'Settings',
        notifications_section: 'Notifications',
        event_reminders: 'Event reminders',
        event_reminders_subtitle: 'Alerts you before your events',
        event_reminders_disabled_title: 'Reminders disabled',
        event_reminders_disabled_message:
          'New event reminders will no longer be scheduled.\n\nKeep in mind: the reminders you already had scheduled may still appear if they were already created.',
        new_rescues: 'New rescues nearby',
        new_rescues_subtitle: 'Alerts you if a rescue appears within 2 km of your location',
        rescues_alerts_title: 'Nearby rescue alerts',
        rescues_alerts_message:
          'ANIMA will notify you when a new rescue appears within an approximate 2 km radius near your location.',
        preferences_section: 'Preferences',
        language: 'Language',
        language_subtitle: 'Select the app language',
        appearance: 'Appearance',
        appearance_subtitle_real: 'Switch between light mode and dark mode',
        light_mode_short: 'Light',
        dark_mode_short: 'Dark',
        community_section: 'Support',
        contact_support: 'Contact support',
        contact_support_subtitle: 'Write to us if you have questions or problems',
        propose_feature: 'Propose a feature',
        propose_feature_subtitle: 'Send us your idea to improve ANIMA',
        about_section: 'About',
        terms_conditions: 'Terms and conditions',
        terms_conditions_subtitle: 'Read the general conditions of use of the app',
        app_version: 'App version',
        logout_button: 'Log out',
        logout_confirm_title: 'Log out',
        logout_confirm_message: 'Are you sure you want to leave?',
        logout_error: 'Could not log out.',
        cancel: 'Cancel',
        yes_logout: 'Yes, leave',
        close: 'Close',
        error_alert: 'Error',
        error_open_mail: 'Could not open the mail app.',
        terms_placeholder_long:
          'This is a temporary terms and conditions text for {{brand}}. Here it will be explained that the application helps report rescues, view alerts, receive notifications, and make communication between users easier. It will also indicate that each person is responsible for the use they make of the published information, that reports must be real and respectful, and that the platform must not be used for false, offensive, or misleading content. In addition, it may include that ANIMA tries to support animal rescue, but does not guarantee immediate veterinary care or direct physical intervention.',
      },

      navigation: {
        first_pet: 'Register your first pet',
        events: 'Event calendar',
        profile: 'My profile',
        edit_profile: 'Edit my profile',
        edit_pet: 'Edit pet profile',
        add_pet: 'Add new pet',
        collar: 'Smart collar',
        collar_graphs: 'Collar charts',
        collar_location: 'GPS location',
        collar_alerts: 'Collar alerts',
        collar_history: 'History and reports',
        reports: 'My reports',
        teleconsult: 'Veterinary teleconsultation',
        comments: 'Comments',
        clinics_map: 'Veterinary clinics',
        settings: 'Settings',
        training: 'Training guide',
        chatbot: 'Assistant',
      },

      drawer: {
        home: 'Home',
        rescue: 'I rescue',
        rescues: 'View rescues',
        community: 'Community',
        teleconsult: 'Teleconsultation',
        clinics: 'Clinics Maps',
        rescue_mode: 'Rescue mode',
        guest: 'Guest',
        owner_prefix: 'Owner:',
        logout: 'Log out',
        logout_guest: 'Exit rescue mode',
        logout_title: 'Log out',
        logout_guest_title: 'Exit rescue mode',
        logout_message: 'Are you sure you want to leave?',
        logout_guest_message: 'Are you sure you want to exit rescue mode?',
        loading: 'Loading...',
        my_pet: 'My Pet',
        you: 'You',
        yes_exit: 'Yes, leave',
        cancel: 'Cancel',
      },

      home: {
        greeting: 'Hello, {{name}}!',
        howAreYou: 'How are you feeling today?',
        loading_profiles: 'Loading profiles...',
        no_pets_title: 'You do not have pets',
        no_pets_message: "Let's register your first pet.",
        profiles_error: 'Could not get the information of your pets.',
        no_pet_profile: 'There is no pet profile to show.',
        guest_header_subtitle: 'Solidarity rescue mode',
        guest_welcome_message: 'Hello, {{name}}!',
        guest_welcome_name:
          'Thank you for helping. From here you can report little animals and see active rescues.',
        guest_card_report_title: 'Report little animal',
        guest_card_report_description: 'Publish if you saw a little animal that needs help',
        guest_card_rescues_title: 'View rescues',
        guest_card_rescues_description: 'See posts and active rescue cases',
        header_subtitle: "Let's take care of your best friend",
        welcome_back: 'Hello again!',
        ready_for_action: '{{name}}, ready for action?',
        card_collar_title: 'View collar',
        card_collar_description: 'Real-time monitoring',
        card_profile_title: 'My profile',
        card_profile_description: 'Your info and your pets info',
        card_settings_title: 'Settings',
        card_settings_description: 'Set up app',
        bottom_home: 'Home',
        bottom_reports: 'Reports',
        bottom_events: 'Events',
        bottom_training: 'Train',
        select_pet: 'Select a pet',
        add_another_pet: 'Add another pet',
        clinic_info: 'Clinic information',
        linked_clinic: 'Linked clinic',
        no_address_registered: 'No registered address',
        not_belongs_clinic: 'You do not belong to a clinic yet',
        not_belongs_clinic_message:
          'Your pet does not have a collar or is not linked to a clinic yet. When it is, you will be able to access televeterinary care, monitoring, and other functions.',
        go_to_televet: 'Go to televeterinary care',
        link_pet_or_collar: 'Link pet or collar',
      },

      reportes: {
        exportTitle: 'Export reports',
        exportDescription:
          'Generate and share your reports in PDF or Excel in a clear and organized way.',
        step1: 'Step 1 — Select what you want to export',
        step2: 'Step 2 — Select the format',
        step3: 'Step 3 — Set up the report',
        selectDate: 'Select a date',
        selected: 'Selected',
        tapToAdd: 'Tap to add',
        pet: 'Pet',
        allPets: 'All pets',
        allPetsFileName: 'All pets',
        dateRange: 'Date range',
        from: 'From',
        to: 'To',
        generating: 'Generating...',
        generateAndShare: 'Generate and share',
        generatedOk: 'The report was generated correctly.',
        generateError: 'Could not generate the report.',
        loadPetsError: 'Could not load your pets.',
        missingInfoTitle: 'Information missing',
        selectAtLeastOneType: 'Select at least one type of report.',
        invalidRangeTitle: 'Invalid range',
        invalidRangeMessage: 'The start date cannot be greater than the end date.',
        formatsBadge: 'PDF / Excel',
        types: {
          events: 'Events',
          eventsDesc: 'Export scheduled events of your pets',
          teleconsults: 'Teleconsultations',
          teleconsultsDesc: 'Export the teleconsultation history',
          rescues: 'Rescues',
          rescuesDesc: 'Export rescue reports and activity',
        },
        formats: {
          pdfDesc: 'Document ready to share or print',
          excelDesc: 'Editable file to organize and review data',
        },
      },

      common: {
        ok: 'OK',
        save: 'Save',
        delete: 'Delete',
        cancel: 'Cancel',
        exit: 'Exit',
        clear: 'Clear',
        close: 'Close',
        error: 'Error',
        done: 'Done',
        success: 'Success',
        permission_denied: 'Permission denied',
        location_disabled: 'Location disabled',
        events_channel: 'Events',
        rescues_channel: 'Rescues',
      },

      permissions: {
        events_notifications_required:
          'To receive event reminders, you must allow notifications on your phone.',
        rescues_notifications_required:
          'To receive nearby rescue alerts, you must allow notifications on your phone.',
        rescues_location_required:
          'To detect rescues near you, you must allow location while using the app.',
      },

      eventos: {
        loadingAgenda: 'Loading your agenda...',
        defaultPetName: 'Your pet',
        unspecifiedPet: 'Not specified',

        header: {
          eventsOf: 'Events of',
          past: '(past)',
          addButton: '+ ADD',
          remindersDisabled: '🔕 Reminders disabled in Settings.',
        },

        modal: {
          newEvent: 'New event',
        },

        form: {
          title: 'Event title',
          titlePlaceholder: 'Example: Rabies vaccine',
          pet: 'Pet',
          type: 'Event type',
          time: 'Event time',
          remindMe: 'Remind me',
          remindersDisabledMessage:
            '🔕 Disabled in Settings (the event will still be saved).',
          notes: 'Additional notes',
          notesPlaceholder: 'Additional information, dose, veterinarian...',
        },

        empty: {
          noEvents: 'There are no events for this day.',
          addEvent: 'Tap on "+ ADD" to create one!',
        },

        reminders: {
          atMoment: 'At the time of the event',
          fifteenMinutesBefore: '15 minutes before',
          thirtyMinutesBefore: '30 minutes before',
          oneHourBefore: '1 hour before',
          twoHoursBefore: '2 hours before',
          oneDayBefore: '1 day before',
          twoDaysBefore: '2 days before',
          oneWeekBefore: '1 week before',
        },

        types: {
          vacuna: 'Vaccine',
          consulta: 'Consultation',
          medicamento: 'Medication',
          baño: 'Bath',
          desparasitacion: 'Deworming',
          otro: 'Other',
        },

        alerts: {
          noPetsTitle: 'You do not have pets',
          noPetsMessage:
            'To use the calendar, you need to register a pet.',
          loadInitialError:
            'Could not load the information. Please try again.',
          reloadError: 'Could not update the events.',
          noPetsShortTitle: 'No pets',
          noPetsShortMessage:
            'You must register a pet first to be able to create events.',
          selectDateTitle: 'Select a date',
          selectDateMessage:
            'Please choose a day in the calendar to add an event.',
          pastDateTitle: 'Past date',
          pastDateMessage:
            'You can see the old events of this day ✅\n\nBut you cannot create new events on past dates.',
          titleRequired: 'The title is required',
          petRequired: 'You must select a pet',
          noPastEvents: 'You cannot create events on past dates',
          successTitle: 'Success!',
          savedWithoutReminder:
            'Event saved ✅\n\n🔕 Reminders disabled in Settings, so no notification was scheduled.',
          savedWithReminder: 'Event saved and reminder scheduled',
          savedAdjustedReminder:
            'Event saved ✅\n\n⚠️ The selected reminder was already in the past, so it was scheduled “at the time of the event”.',
          savedReminderError:
            'Event saved ✅\n\n⚠️ The reminder could not be scheduled.',
          permissionDeniedExtra:
            '\n\nCheck notification permissions in the phone Settings.',
          unknownReminderExtra:
            '\n\nIt may be due to system restrictions or permissions.',
          saveErrorPrefix: 'The event could not be saved: ',
          unknownError: 'Unknown error',
          deleteConfirmTitle: 'Confirm deletion',
          deleteConfirmMessage:
            'Are you sure you want to delete this event and its reminder?',
          deleteSuccessTitle: '✅ Success',
          deleteSuccessMessage: 'Event and reminder deleted.',
          deleteError: 'The event could not be deleted.',
        },
      },

      notificaciones: {
        title: 'Notifications',
        empty: 'You do not have notifications yet.',
        actions: {
          clear: 'Clear',
        },
        alerts: {
          clearTitle: 'Clear notifications',
          clearMessage:
            'Are you sure you want to delete all the history?',
          notificationTitle: 'Notification',
          noScreenAssociated:
            'There is no screen associated with this notification.',
        },
      },

      teleconsulta: {
        error_title: 'Error',
        attention_title: 'Attention',
        unavailable_title: 'Teleconsultation not available',
        loading: 'Loading teleconsultations...',
        title: 'Teleconsultation',
        subtitle: 'Remote veterinary consultations',
        new_consult: 'New Consultation',
        new_consult_subtitle: 'Request a veterinary consultation from your home',
        select_pet: 'Select your pet',
        linked_clinic: 'Linked clinic',
        no_clinic_yet: 'You do not belong to a clinic yet',
        no_clinic_address: 'No registered address',
        no_clinic_message:
          'Your pet does not have an ANIMA collar linked. When you have it, you will be able to use televeterinary care and monitoring.',
        reason_label: 'Reason for the consultation',
        reason_placeholder: 'Example: My little dog has not eaten for two days...',
        characters_suffix: 'characters (minimum 10)',
        sending: 'Sending request...',
        request_consult: 'Request Consultation',
        search_placeholder: 'Search by pet, reason, veterinarian or clinic...',
        state: 'State',
        pet: 'Pet',
        date: 'Date',
        today: 'Today',
        week: 'Week',
        month: 'Month',
        clear_filters: 'Clear filters',
        my_consults: 'My Consultations',
        history: 'History of requested teleconsultations',
        showing_results: 'Showing {{filtered}} of {{total}} consultations',
        results_found_one: '{{count}} consultation was found',
        results_found_other: '{{count}} consultations were found',
        no_consults_found: 'No consultations found',
        no_consults: 'You do not have consultations',
        no_consults_filters: 'There are no consultations that match the applied filters.',
        no_consults_message: 'When you request a teleconsultation, it will appear here.',
        register_pet_title: 'Register your pet',
        register_pet_message:
          'To request a teleconsultation, you first need to register at least one pet.',
        register_pet_button: 'Register Pet',
        need_pet_before_request:
          'You must register a pet before requesting a consultation.',
        unavailable_message:
          'Your pet does not have a collar or does not belong to a clinic yet.',
        reason_required: 'Please describe the reason for the consultation.',
        reason_min:
          'The reason must have at least 10 characters so the veterinarian can understand it better.',
        success_title: 'Perfect!',
        success_message:
          'Your request was sent successfully to {{clinic}}.',
        understood: 'Understood',
        cancel_title: 'Cancel Consultation',
        cancel_message: 'Are you sure you want to cancel this consultation?',
        no: 'No',
        yes_cancel: 'Yes, cancel',
        cancelled_title: 'Consultation cancelled',
        cancelled_message: 'The consultation has been cancelled successfully.',
        invalid_date: 'Invalid date',
        pending: 'Pending',
        accepted: 'Accepted',
        completed: 'Completed',
        rejected: 'Rejected',
        cancelled: 'Cancelled',
        unknown: 'Unknown',
        consult_for: 'Consultation for {{name}}',
        pet_default: 'Pet',
        clinic: 'Clinic',
        no_clinic: 'No clinic',
        location: 'Location',
        reason: 'Reason',
        no_description: 'No description',
        veterinarian: 'Veterinarian',
        join_video_call: 'Join Video Call',
        opening: 'Opening...',
        cancel_consult: 'Cancel Consultation',
        no_video_link: 'There is no video call link available.',
        open_link_error_title: 'The link could not be opened',
        open_link_error_message:
          'Try again. If the problem continues, ask for a valid Meet link again.',
        video_error: 'The video call link could not be opened.',
        load_data_error:
          'Your data could not be loaded. Check your connection and try again.',
        send_error: 'The request could not be sent.',
      },

      clinicas_map: {
        route_error_title: 'Route error',
        route_error_message:
          'The route could not be calculated for {{mode}}.\n\nCheck your connection and try again.',
        permission_denied_title: 'Permission denied',
        permission_denied_message:
          'AnimTech needs access to your location to show you nearby clinics.',
        location_error: 'The location could not be obtained.',
        connection_error_title: 'Connection error',
        connection_error_message: 'Check your internet connection and try again.',
        loading_location: 'Getting your location...',
        loading_clinics: 'Loading nearby clinics...',
        retry: 'Retry',
        no_address: 'No address',
        view_in_list: 'View in list ↓',
        satellite: 'Satellite',
        map: 'Map',
        near: 'Near',
        normal: 'Normal',
        far: 'Far',
        searching: 'Searching...',
        clinics_found: '{{count}} clinics found',
        no_address_specified: 'No address specified',
        how_to_arrive: 'How do you want to get there?',
        calculating_route: 'Calculating route {{mode}}...',
        connection_error: 'Connection error',
      },

      transport: {
        auto: 'Car',
        walk: 'Walk',
        bicycle: 'Bicycle',
        motorcycle: 'Motorcycle',
      },

      rescues: {
        common: {
          date_not_available: 'Date not available',
          invalid_date: 'Invalid date',
          just_now: 'Just now',
          minutes_ago_one: '1 minute ago',
          minutes_ago_other: '{{count}} minutes ago',
          hours_ago_one: '1 hour ago',
          hours_ago_other: '{{count}} hours ago',
          one_day_ago: '1 day ago',
          days_ago_one: '1 day ago',
          days_ago_other: '{{count}} days ago',
          weeks_ago_one: '1 week ago',
          weeks_ago_other: '{{count}} weeks ago',
        },

        center: {
          title: 'Rescue center',
          subtitle: 'Help, follow-up and community',
          view_list: 'View list',
          view_map: 'View map',
          tabs: {
            active: 'Active',
            in_progress: 'In progress',
            finished: 'Finished',
            mine: 'My rescues',
          },
        },

        active: {
          loading: 'Loading active rescues...',
          empty_title: 'There are no pending rescues',
          empty_subtitle: 'For now there are no active reports. A good sign for the little animals.',
          empty_subtitle_list: 'For now there are no active reports. A good sign for the little animals.',
          card_title: 'Rescue #{{index}}',
          anonymous_user: 'Anonymous user',
          contact_both: 'WhatsApp and email available',
          contact_whatsapp: 'WhatsApp available',
          contact_email: 'Email available',
          contact_none: 'No direct contact published',
          help_now: 'Help now',
          cant_help: "I can't",
          needs_help: 'Needs help',
          publication: 'Publication',
          no_description: 'No description',
          details: 'Details',
          distance_text: '{{distance}} km away',
          how_to_get_there: 'How to get there',
          calculating_route: 'Calculating route...',
          route_unavailable_title: 'Route unavailable',
          route_unavailable_message: 'The route could not be calculated right now.',
          whatsapp_message:
            'Hello, I saw your rescue post on ANIMA. I want to help with this case: {{desc}}',
          default_case: 'Animal rescue',
          whatsapp_error: 'Could not open WhatsApp.',
          email_subject: 'Help for rescue in ANIMA',
          email_body:
            'Hello, I saw your rescue post and I want to help. Case: {{desc}}',
          email_error: 'Could not open email.',
          email_button: 'Email',
          no_location: 'No location available',
          google_maps_error: 'Could not open Google Maps.',
          login_required_title: 'You need to log in',
          login_required_message: 'To accept a rescue you must log in.',
          volunteer: 'Volunteer',
          creator_notified: 'Your rescue was accepted by {{name}}.',
          accepted_title: 'Rescue accepted',
          accepted_message:
            'Thank you for helping 💙\n\nThe person who published the rescue will now be able to see that someone accepted it.',
          accept_error: 'Could not accept the rescue.',
          reject_title: 'Understood',
          reject_message: 'That rescue will no longer appear in your list for now.',
          sheet_title_zero: 'There are no active rescues',
          sheet_title_one: '1 active rescue',
          sheet_title_other: '{{count}} active rescues',
          transport: {
            car: 'Car',
            walk: 'Walk',
            bike: 'Bike',
            motorcycle: 'Motorcycle',
          },
        },

        progress: {
          loading: 'Loading rescues in progress...',
          login_title: 'You must log in',
          login_message: 'Log in to view your rescues in progress.',
          card_title: 'Rescue #{{index}}',
          status: 'In progress',
          started: 'Started',
          reported_by: 'Reported by',
          has_contact: 'Has contact available',
          no_contact: 'Does not have contact available',
          photo_added: 'Photo added',
          uploading: 'Uploading...',
          change_photo: 'Change photo',
          add_photo: 'Add photo',
          finish_rescue: 'Finish rescue',
          uploading_progress: 'Uploading photo... {{progress}}%',
          need_photo_warning: 'You must add a photo before finishing the rescue.',
          empty_title: 'You do not have rescues in progress',
          empty_subtitle: 'When you accept a rescue, it will appear here.',
          photo_upload_failed: 'The photo could not be uploaded.',
          camera_permission_needed: 'You must allow access to the camera.',
          gallery_permission_needed: 'You must allow access to the gallery.',
          photo_saved_title: 'Photo saved',
          photo_saved_message: 'The photo was saved correctly.',
          photo_save_error: 'The photo could not be saved.',
          photo_options_title: 'Add photo',
          photo_options_message: 'Choose how you want to add the photo.',
          take_photo: 'Take photo',
          choose_gallery: 'Choose from gallery',
          final_comment_title: 'Final comment',
          final_comment_subtitle: 'You can add a final comment about the rescue.',
          final_comment_placeholder: 'Write a final comment...',
          finish_button: 'Finish',
          finish_contact_hint: '\n\nThe contact person will be able to see that the rescue was finished.',
          finished_title: 'Rescue finished',
          finished_message: 'The rescue was finished correctly.',
          finish_error: 'The rescue could not be finished.',
          photo_required_title: 'Required photo',
          photo_required_message: 'You must add a photo before finishing the rescue.',
          confirm_finish_title: 'Finish rescue',
          confirm_finish_message: 'How do you want to finish this rescue?',
          finish_without_comment: 'Finish without comment',
          add_comment: 'Add comment',
        },

        finished: {
          loading: 'Loading finished rescues...',
          stats: {
            successful: 'Successful',
            average: 'Average',
            with_photo: 'With photo',
            with_comment: 'With comment',
          },
          card_title: 'Rescue #{{index}}',
          status: 'Finished',
          finished_at: 'Finished',
          rescuer: 'Rescuer',
          volunteer: 'Volunteer',
          duration: 'Duration',
          photo_tag: 'Photo',
          comment_tag: 'Comment',
          details_button: 'Details',
          empty_title: 'There are no finished rescues',
          empty_subtitle: 'When rescues are finished, they will appear here.',
          modal_title: 'Rescue details',
          description: 'Description',
          information: 'Information',
          reported_by: 'Reported by',
          anonymous: 'Anonymous user',
          finished_date: 'Finish date',
          photo: 'Photo',
          final_comment: 'Final comment',
          share_title: 'Finished rescue',
          share_footer: 'Shared from ANIMA',
          share_modal_title: 'Share rescue',
          share_button: 'Share',
          share_error: 'The rescue could not be shared.',
        },

        mine: {
          loading: 'Loading my rescues...',
          login_title: 'You must log in',
          login_message: 'Log in to view your rescues.',
          stats: {
            total: 'Total',
            helped: 'Helped',
            reported: 'Reported',
            finished: 'Finished',
          },
          status_completed: 'Finished',
          status_in_progress: 'In progress',
          status_pending: 'Pending',
          i_helped: 'I helped in this rescue',
          i_reported: 'I reported this rescue',
          duration: 'Duration',
          photo_tag: 'Photo',
          comment_tag: 'Comment',
          view_button: 'View',
          empty_title: 'You do not have rescues',
          empty_subtitle: 'Your reported or helped rescues will appear here.',
          modal_title: 'My rescue detail',
          description: 'Description',
          participation: 'Participation',
          state: 'State',
          reported_by: 'Reported by',
          anonymous: 'Anonymous user',
          rescuer: 'Rescuer',
          photo: 'Photo',
          final_comment: 'Final comment',
          share_helper_title: 'I helped in this rescue',
          share_reporter_title: 'I reported this rescue',
          share_footer: 'Shared from ANIMA',
          share_modal_title: 'Share my rescue',
          share_button: 'Share',
        },

        report: {
          title: 'Report rescue',
          header_subtitle: 'Locate and describe the situation',
          loading_location: 'Getting your location...',
          loading_location_hint: 'This may take a few seconds',
          loading_location_subtitle: 'Getting location...',
          map_error_title: 'Could not load the map',
          map_error_subtitle: 'Could not load the map',
          discard_title: 'Discard report',
          discard_message: 'Are you sure you want to leave? The written information will be lost.',
          location_denied_short: 'Location permissions denied',
          location_error_short: 'Could not get the location',
          location_unavailable_title: 'Location unavailable',
          location_unavailable_message:
            'Location permission was not given. A general map will be shown so you can locate the rescue manually.',
          approx_location_title: 'Approximate location',
          approx_location_message:
            'Could not get your exact location. You can still move the map to the correct place.',
          approx_location_short: 'Approximate location, move the map',
          map_marker_title: 'Rescue location',
          map_marker_desc: 'Move the map to adjust the exact place',
          map_approx_hint: 'Approximate location. Move the map to the correct point.',
          description_label: 'Describe the situation *',
          description_placeholder: 'Example: Injured little dog, it is alone and seems scared...',
          characters: 'characters',
          whatsapp_label: 'WhatsApp (optional)',
          whatsapp_placeholder: 'Example: 72233445',
          whatsapp_help:
            'If it is a Bolivia number, write only the 8 digits. ANIMA will save it with country code.',
          whatsapp_saved_as: 'It will be saved as:',
          invalid_number: 'Invalid number',
          email_label: 'Email (optional)',
          email_placeholder: 'Example: mail@example.com',
          optional_contact_info:
            'WhatsApp and email are optional. If you do not want to share them, you can still publish the rescue with only the description.',
          publish_button: 'Publish rescue',
          publishing: 'Publishing...',
          clear_form: 'Clear form',
          clear_title: 'Clear form',
          clear_message: 'Are you sure you want to erase what was written?',
          guest_user: 'Guest user',
          success_title: 'Rescue published',
          success_message:
            'Your rescue has already been published.\n\nPlease wait a few minutes for someone to accept the rescue or contact you.',
          view_rescues: 'View rescues',
          publish_another: 'Publish another',
          publish_error_message:
            'Could not publish the rescue. Check your internet and try again.',
          refresh_location_error_title: 'Could not update',
          refresh_location_error_message: 'Could not get your current location.',
          validation_missing_desc_title: 'Description missing',
          validation_missing_desc_message: 'Write what is happening with the little animal.',
          validation_short_desc_title: 'Very short description',
          validation_short_desc_message:
            'Add a little more detail so they can help better.',
          validation_location_not_ready_title: 'Location not ready',
          validation_location_not_ready_message:
            'Wait a moment or move the map manually.',
          validation_whatsapp_title: 'Invalid WhatsApp',
          validation_whatsapp_numbers: 'Write only numbers in WhatsApp.',
          validation_whatsapp_message:
            'Write a correct number. You can use 8 digits if it is from Bolivia, or the full number with country code.',
          validation_email_title: 'Invalid email',
          validation_email_message: 'Check the email you wrote.',
        },
      },

      adiestramiento: {
        loading: 'Getting everything ready for your pet...',
        tipsTitle: 'Living together tips for your {{tipo}}',
        tutorialsTitle: '📚 Training tutorials',
        footerTip:
          '🎯 Remember: patience and positive reinforcement are key for good training.',
        unknownSpeciesMessage:
          '⚠️ The species "{{especie}}" could not be identified. Showing general tips.',

        alerts: {
          noPetProfileFound: 'A pet profile was not found.',
          noPetTitle: 'No Pet',
          noPetMessage: 'Register a pet to see the tips.',
          loadError: 'The information could not be loaded.',
          noPetProfileToShow: 'There is no pet profile to show.',
        },

        perro: {
          consejos: {
            p1: {
              title: 'The power of positive reinforcement',
              description:
                'Reward every good behavior with treats or praise. This creates a positive association and speeds up learning much more than punishment.',
            },
            p2: {
              title: 'Crate/carrier training',
              description:
                'Make the carrier a safe and happy place, not a punishment. Feed it inside, put its favorite toys there. It will be its refuge and will make trips easier.',
            },
            p3: {
              title: 'Managing chewing',
              description:
                'Puppies explore with their mouths. Offer suitable chew toys and redirect its attention to them if it bites something inappropriate.',
            },
            p4: {
              title: 'Socialization is key',
              description:
                'From puppyhood, expose your dog to different people and dogs in a safe way. A well-socialized dog is a happy and balanced dog.',
            },
            p5: {
              title: 'Quality walks',
              description:
                'A walk is not only for going to the bathroom. Let it sniff and explore. It is its way of reading the "news" of the neighborhood and it stimulates it mentally.',
            },
          },

          tutoriales: {
            tp1: {
              title: 'Sit ("sit")',
              pro_tip:
                'Use small and tasty treats. Keep sessions short (2-5 min) and always end on a positive note.',
              steps: [
                'Hold a treat near its nose.',
                'Move your hand upward, above its head. Its head will follow the treat and its bottom will go down.',
                'When it sits, say "sit" or "sienta" and give it the treat and lots of praise.',
                'Repeat several times. Consistency is key!',
              ],
            },
            tp2: {
              title: 'Give paw ("paw")',
              pro_tip:
                'Some dogs respond better to a gesture than to the voice at first. Combine both for a better result.',
              steps: [
                'Ask it to sit. Show a treat in your closed hand.',
                'Wait for it, out of curiosity, to touch your hand with its paw.',
                'The moment it does, say "paw" and open your hand to give it the treat.',
                'Practice until it raises the paw only with the verbal command.',
              ],
            },
            tp3: {
              title: 'Lie down ("échate" / "down")',
              pro_tip:
                'Never force your dog to lie down. Make it its idea. If it does not work, try again later.',
              steps: [
                'First, ask it to sit.',
                'Hold a treat near its nose and slowly lower your hand to the floor, between its paws.',
                'Its head will follow it and it will lie down to reach it. Say "down" as soon as it does and give it the treat.',
                'Lots of patience and positivity!',
              ],
            },
            tp4: {
              title: 'Leave it ("leave that")',
              pro_tip:
                'This command can save your dog’s life. Practice it with low-value objects first, before moving on to food or real temptations.',
              steps: [
                'Place a not very interesting treat on the floor and cover it with your hand. Say "leave that".',
                'Your dog will try to take it. Ignore it. When it gives up and moves away, give it a much better treat from your other hand.',
                'Repeat until, when hearing "leave that", it ignores the object on the floor and looks at you waiting for the good treat.',
              ],
            },
            tp5: {
              title: 'Coming when called ("come")',
              pro_tip:
                'Never call your dog to scold it. The command "come" must always have a positive consequence.',
              steps: [
                'Start in a closed and safe place. Move a few steps away from your dog.',
                'Say "come" in a happy voice and clap. When it comes to you, give it lots of praise and treats.',
                'Practice in different places, gradually increasing the distance.',
                'Only practice outdoors when it is well trained at home.',
              ],
            },
          },
        },

        gato: {
          consejos: {
            g1: {
              title: 'Understand its body language',
              description:
                'A puffed-up tail like a brush means fear. A slow blink is a cat kiss. Learning its language will strengthen your bond.',
            },
            g2: {
              title: 'The perfect litter box',
              description:
                'The golden rule: one litter box per cat, plus one extra. Keep them impeccably clean and in quiet places. No one likes a dirty bathroom.',
            },
            g3: {
              title: 'The art of petting',
              description:
                'Most cats love petting on the cheeks and under the chin. Avoid the belly and the tail; they are usually forbidden areas.',
            },
            g4: {
              title: 'Environmental enrichment',
              description:
                'An indoor cat needs stimuli. Provide vertical scratching posts, high places to climb, and windows to observe the outside.',
            },
            g5: {
              title: 'Play is hunting',
              description:
                'Use toys like feather wands to simulate hunting. Let it "catch" its prey at the end so the play is satisfying.',
            },
            g6: {
              title: 'Respect its spaces',
              description:
                'Cats need high places and hiding spots where they feel safe. Do not force them to come out of their refuges, let them come to you when they are ready.',
            },
          },

          tutoriales: {
            tg1: {
              title: 'Touch a target ("target")',
              pro_tip:
                '"Targeting" is the basis of almost all feline training. Master this and you will be able to teach almost anything!',
              steps: [
                'Use an object like a stick or your finger (the "target"). Bring it close to your cat.',
                'Out of curiosity, it will touch it with its nose. Right when it does, say "yes!" and give it a treat.',
                'Repeat, moving the target to different places so it has to move to touch it.',
                'Add the word "touch" right before presenting the target.',
              ],
            },
            tg2: {
              title: 'High five',
              pro_tip:
                'If your cat does not raise its paw, try gently touching its paw with your finger to encourage it to lift it.',
              steps: [
                'Hold a treat in your closed hand, a little above its head.',
                'When it raises a paw to try to reach it, say "high five!" and give it the treat.',
                'Practice until it raises the paw just by hearing the word.',
                'Then, present your open hand and reward it only when its paw touches your hand.',
              ],
            },
            tg3: {
              title: 'Go into its carrier',
              pro_tip:
                'Make the carrier just another piece of furniture in the house, always open and with a comfortable blanket inside. That way it will not associate it only with the veterinarian.',
              steps: [
                'Use "targeting" (from the first tutorial) to guide it to touch the inside of the carrier.',
                'Reward every time it approaches or enters voluntarily.',
                'Once it enters confidently, start closing the door for 1 second, reward it and open it.',
                'Gradually increase the time with the door closed. Goodbye stress on trips!',
              ],
            },
            tg4: {
              title: 'Sit ("sit")',
              pro_tip:
                'Cats have a short attention span. If it gets frustrated or leaves, it is time to end the session.',
              steps: [
                'Hold a tasty treat just above your cat’s head.',
                'Slowly move the treat a little backward. To keep eye contact, it will sit.',
                'At the exact moment its bottom touches the floor, say "sit" and give it the treat.',
                'Very short (1-2 minute) and fun sessions are the secret!',
              ],
            },
            tg5: {
              title: 'Coming when called',
              pro_tip:
                'Use a specific sound (like a click or whistle) in addition to its name. Cats respond better to high-pitched sounds.',
              steps: [
                'Start when your cat is relaxed and close to you.',
                'Say its name and make the sound you chose. When it looks at you, give it a treat.',
                'Repeat from short distances, always rewarding when it comes.',
                'Never use this command for something negative, it must always be a positive experience.',
              ],
            },
          },
        },
      },
      chatbot: {
        you: 'You',
        clearChatTitle: 'Clear chat?',
        clearChatMessage: 'The history saved on this phone will be deleted.',
        clearChatConfirm: 'Yes, delete',
        restartMessage: 'Done 😊 Let’s start again. What is happening to your pet? 🐾',
        welcomeDogCat: 'Hello! 🐾 I am AnimBot. Tell me what is happening to your little dog or little cat 😺',
        welcomePet: 'Hello! 🐾 I am AnimBot. Tell me what is happening to your pet 😺',
        noResponse: 'I did not receive a response 😿',
        networkError: 'I could not connect to the server 😿\n\n✅ Check: same WiFi, correct IP, backend on, and firewall.',
        queryError: 'Error in the query 😿',
        loadingChat: 'Loading chat…',
        placeholder: 'Write a message…'
      },

      registroMascota: {
        subtitle: 'One last step to start taking care of your companion.',
        speciesQuestion: 'Is it a dog or a cat?',
        species: {
          dog: 'Dog',
          cat: 'Cat'
        },
        name: 'Name of your pet',
        namePlaceholder: 'Ex.: Rocky, Luna…',
        breed: 'Breed (optional)',
        breedPlaceholder: 'Ex.: Pug, Siamese…',
        birthDate: 'Birth date',
        birthDatePlaceholder: 'Select a date',
        gender: 'Gender',
        genderPlaceholder: 'Select its gender…',
        genderMale: 'Male',
        genderFemale: 'Female',
        collarTitle: 'Link collar (optional)',
        collarPlaceholder: 'Enter collar ID',
        collarInfo: 'If you do not have a collar now, you can link it later.',
        submit: 'Finish registration',
        alerts: {
          incompleteFieldsTitle: 'Incomplete fields',
          incompleteFieldsMessage: 'Please complete the required fields.',
          registerSuccessTitle: 'Registration completed',
          registerSuccessMessage: 'The pet {{nombre}} was registered correctly in ANIMA.\n\nYou can continue to enter the system.',
          continue: 'Continue',
          registerErrorTitle: 'Registration error',
          registerErrorMessage: 'The pet could not be registered.'
        }
      },
      agregarMascota: {
        subtitle: 'Complete the profile of your new pet.',
        speciesQuestion: 'Is it a dog or a cat?',
        species: {
          dog: 'Dog',
          cat: 'Cat'
        },
        name: 'Name of your pet',
        namePlaceholder: 'Ex.: Rocky, Luna…',
        breed: 'Breed (optional)',
        breedPlaceholder: 'Ex.: Pug, Siamese…',
        birthDate: 'Birth date',
        birthDatePlaceholder: 'Select a date',
        gender: 'Gender',
        genderPlaceholder: 'Select its gender…',
        genderMale: 'Male',
        genderFemale: 'Female',
        collarTitle: 'Link collar (optional)',
        collarPlaceholder: 'Ex.: ANIMA-ABC123',
        collarHint: 'If you enter a code, it must exist and have been assigned by a clinic. If you do not have a collar now, you can link it later.',
        submit: 'Add pet',
        alerts: {
          requiredFieldTitle: 'Required field',
          nameRequired: 'You must enter the name of the pet.',
          speciesRequired: 'You must select the species.',
          birthDateRequired: 'You must select the birth date.',
          genderRequired: 'You must select the gender.',
          addedTitle: 'Pet added',
          addedMessage: 'Done! {{nombre}} was added correctly to ANIMA.',
          accept: 'Accept',
          registerErrorTitle: 'Registration error',
          registerErrorMessage: 'The pet could not be registered.'
        }
      },

      editarMascota: {
        defaultPetName: 'your pet',
        thisPet: 'this pet',
        species: 'Species',
        speciesDog: 'Dog',
        speciesCat: 'Cat',
        name: 'Name',
        namePlaceholder: 'Name of the pet',
        breed: 'Breed (optional)',
        breedPlaceholder: 'Breed',
        gender: 'Gender',
        genderMale: 'Male',
        genderFemale: 'Female',
        birthDate: 'Birth date',
        collarId: 'Collar identifier (optional)',
        collarPlaceholder: 'Ex.: ANIMA-ABC123',
        collarHint: 'If you write a code, it must exist and have been assigned by a clinic.',
        additionalNotes: 'Additional notes',
        additionalNotesPlaceholder: 'Allergies, behavior, etc.',
        saveChanges: 'Save changes',
        deletePet: 'Delete pet',
        alerts: {
          permissionRequiredTitle: 'Required permission',
          permissionRequiredMessage: 'You need to allow access to your gallery to change the photo.',
          imageSelectError: 'The image could not be selected.',
          requiredFieldTitle: 'Required field',
          nameRequired: 'You must enter the name of the pet.',
          speciesRequired: 'You must select the species.',
          birthDateRequired: 'You must select the birth date.',
          genderRequired: 'You must select the gender.',
          savedTitle: 'Changes saved ✅',
          savedMessage: 'The profile of {{nombre}} was updated correctly.',
          accept: 'Accept',
          updateErrorMessage: 'The pet could not be updated.',
          deleteTitle: 'Delete pet',
          deleteMessage: 'Are you sure you want to delete {{nombre}}?\n\nThis action cannot be undone.',
          deletedTitle: 'Pet deleted ✅',
          deletedMessage: 'The record was deleted correctly.'
        }
      },

      editarUsuario: {
        name: 'Name',
        namePlaceholder: 'Your name',
        lastName: 'Last name',
        lastNamePlaceholder: 'Your last name',
        email: 'Email',
        emailPlaceholder: 'Email',
        phone: 'Phone',
        phonePlaceholder: 'Phone',
        saveChanges: 'Save changes',
        alerts: {
          emailRequired: 'The email is required.',
          updatedProfile: 'Your profile has been updated.',
          updateError: 'Your profile could not be updated.'
        }
      },
      perfil: {
        errors: {
          loadData: 'The data could not be loaded. Please try again.'
        },
        retry: 'Retry',
        loadingProfiles: 'Loading profiles...',
        userSectionTitle: 'My profile',
        petsSectionTitle: 'My pets',
        fullName: 'Full name',
        email: 'Email',
        phone: 'Phone',
        petSpecies: 'Species',
        petBirthDate: 'Birth date',
        petGender: 'Gender',
        petCollarLinked: 'Linked collar',
        petNotes: 'Notes',
        noPetsYet: 'You do not have registered pets yet.',
        noNotes: 'No notes.',
        notSpecified: 'Not specified',
        notLinked: 'Not linked',
        species: {
          dog: 'Dog',
          cat: 'Cat'
        }
      },
      collar: {
        loading: {
          connecting: 'Connecting to the collar...'
        },
        labels: {
          wellness: 'Wellness',
          last_update: 'Last update'
        },
        metrics: {
          body_temperature: 'Body temperature',
          activity_estimated: 'Activity (estimated)',
          environment_temperature: 'Environment temperature',
          body_vs_environment_difference: 'Body vs environment difference'
        },
        sections: {
          temperature_interpretation: 'Temperature interpretation',
          temperature_tip: 'Tip: if something does not match, repeat and check the history.',
          activity_interpretation: 'Activity interpretation'
        },
        actions: {
          charts: 'Charts',
          gps_location: 'GPS location',
          history: 'History',
          system_info: 'System Info'
        },
        alerts: {
          firebase_error: 'Firebase connection error'
        },
        environment: {
          advice: {
            default: 'Water available and comfortable environment.',
            hot: 'Heat: shade and water.',
            warm: 'Mild: hydrate.',
            cool: 'Cool: normal.',
            cold: 'Cold: coat if it shivers.'
          }
        },
        behavior: {
          states: {
            resting: 'Resting',
            calm: 'Calm',
            active: 'Active',
            very_active: 'Very active',
            restless: 'Restless',
            very_upset: 'Very upset'
          },
          descriptions: {
            resting: 'Little activity detected.',
            calm: 'Low and normal activity.',
            active: 'Moderate activity.',
            very_active: 'High activity.',
            restless: 'Very high activity.',
            very_upset: 'Extremely high activity.'
          },
          tips: {
            resting: 'Normal if it is resting.',
            calm: 'No actions for now.',
            active: 'Good. Water if it is hot.',
            very_active: 'If it is not play, check stimuli.',
            restless: 'Reduce noise and observe 5–10 min.',
            very_upset: 'If it continues or there are symptoms, consult.'
          }
        },
        thermal: {
          states: {
            evaluating: 'Evaluating...',
            low: 'Low',
            a_bit_low: 'A bit low',
            normal: 'Normal',
            a_bit_high: 'A bit high',
            high: 'High',
            very_high: 'Very high'
          },
          descriptions: {
            reading: 'Reading temperature...',
            low: 'Low reading. Keep warm and repeat measurement.',
            a_bit_low: 'A little low. Repeat in 10–15 min.',
            normal: 'In normal range. Continue monitoring.',
            a_bit_high: 'A little high. Rest + water; repeat.',
            high: 'High. Cool place and confirm reading.',
            very_high: 'Very high. Cool the environment and consult.'
          },
          comfort: {
            very_similar: 'Environment similar to the body.',
            slight_difference: 'Slight difference.',
            noticeable_difference: 'Noticeable difference.',
            big_difference: 'Big difference: check comfort.'
          }
        },
        wellness: {
          states: {
            attention: 'Attention',
            monitoring: 'Monitoring',
            slight_variation: 'Slight variation',
            stable: 'Stable'
          },
          recommendations: {
            attention: 'Confirm reading and observe symptoms. If it continues, consult.',
            monitoring: 'Rest, water, and fewer stimuli. Repeat in 10–15 min.',
            slight_variation: 'Keep hydration and check history if it repeats.',
            stable: 'Everything stable. Continue with normal monitoring.'
          }
        },
        location: {
          gps_not_available: 'GPS not available',
          gps_active: 'GPS active',
          no_signal: 'No signal',
          no_gps_signal: 'No GPS signal',
          active: 'Active',
          no_signal_short: 'No signal'
        },
        system_info: {
          title: 'System information',
          auto_save: 'Automatic saving',
          active: 'Active',
          inactive: 'Inactive',
          saved_by_date: 'Saved by date in Firebase.',
          real_time_reading: 'Real-time reading.',
          last_update: 'Last update',
          saved_data: 'It saves: temperature, activity, and GPS.',
          note: 'Note: the collar is orientative. For diagnosis, veterinarian.',
          understood: 'Understood'
        },
        backup: {
          title: 'Automatic backup of readings',
          line1: 'Each reading is saved by date (YYYY-MM-DD).',
          line2: 'It includes temperature, activity, and GPS.',
          line3: 'Recommendation: check the history if a value repeats.'
        }
      },
      collarLocation: {
        loading: {
          getting_gps_location: 'Getting GPS location...'
        },
        status: {
          searching_gps: 'Searching GPS...'
        },
        sections: {
          gps_status: 'GPS status',
          estimated_location: 'Estimated location',
          data: 'Data'
        },
        labels: {
          updated: 'Updated',
          from_home: 'from home',
          latitude: 'Latitude',
          longitude: 'Longitude'
        },
        actions: {
          google_maps: 'Google Maps',
          coordinates: 'Coordinates'
        },
        metrics: {
          distance_from_home: 'Distance from home',
          distance_help: 'It helps to know if it is near or far.',
          reference_home: 'Reference (Home)',
          active: 'Active',
          can_be_configured_later: 'It can be configured later.'
        },
        zone: {
          location_not_available: 'Location not available',
          at_home: 'At home',
          near_home: 'Near home',
          in_neighborhood: 'In the neighborhood',
          in_city: 'In the city',
          far_from_home: 'Far from home'
        },
        tips: {
          active: 'Tip: if you see a strange jump, refresh and see if it repeats.',
          inactive: 'Tip: take it to an open place (without a roof) and try again.'
        },
        errors: {
          load_location: 'The location could not be loaded.',
          connection: 'Connection error.',
          open_google_maps: 'Could not open Google Maps'
        },
        alerts: {
          gps_coordinates_title: 'GPS coordinates'
        },
        map: {
          pet_title: '🐕 Pet',
          home_title: '🏠 Home',
          reference_point: 'Reference point'
        }
      },
      collarHistory: {
        loading: 'Loading history...',
        pet: {
          default_name: 'My pet',
          collar: 'Collar'
        },
        alerts: {
          load_error: 'The history data could not be loaded',
          no_data_title: 'No data',
          no_data_message: 'There is no data to generate the report',
          ready_title: 'Done',
          report_generated: 'Report generated',
          report_error: 'The report could not be generated'
        },
        filters: {
          title: 'Filter by date',
          from: 'From',
          to: 'To',
          search: 'Search',
          searching: 'Searching...'
        },
        quick: {
          today: 'Today',
          yesterday: 'Yesterday',
          seven_days: '7 days',
          thirty_days: '30 days'
        },
        summary: {
          title: 'Summary',
          records: 'records',
          avg_temp: '🌡️ Avg. temp.',
          max_temp: '🔺 Max. temp.',
          min_temp: '🔻 Min. temp.'
        },
        reports: {
          generating: 'Generating...',
          table: '📄 Report (table)',
          charts: '📈 Report (charts)'
        },
        records: {
          title: 'Records',
          found: 'found',
          showing_prefix: 'Showing',
          showing_middle: 'of',
          show_more_hint: 'Use “Show more”.',
          records_suffix: 'records.'
        },
        actions: {
          show_more: 'Show more'
        },
        empty: 'There are no records in this range. Try “7 days” or “30 days”.',
        item: {
          sound_badge: '🔊',
          body_temperature: '🌡️',
          body: 'Body',
          gps_available: '📍 GPS',
          gps_unavailable: '📍 —',
          available: 'Available',
          no_signal: 'No signal',
          time_badge: '🕒',
          time: 'Time'
        }
      },
      collarGraphs: {
        loading: 'Loading charts...',
        alerts: {
          load_history_error: 'The history could not be loaded.',
          connection_error: 'Connection error.'
        },
        empty: {
          no_data_yet: 'There is no data yet.',
          no_records_available: 'There are no records available'
        },
        stats: {
          max: 'Max',
          min: 'Min',
          avg: 'Avg'
        },
        connection: {
          connected: 'Connected (real-time readings)',
          disconnected: 'Offline (readings are not saved)',
          offline_prefix: 'Offline. Last reading:',
          waiting_readings: 'Offline. Waiting for readings...',
          waiting_readings_short: 'Waiting for readings...',
          connected_tip_placeholder: 'When the collar connects, here you will see recommendations according to real readings.',
          no_records_offline: 'Offline. Records are not generated to avoid false data.'
        },
        sections: {
          collar_status: 'Collar status',
          quick_tips: 'Quick tips',
          temperature: 'Temperature',
          activity: 'Activity',
          swipe_hint: 'Swipe to change the chart.',
          summary: 'Summary',
          detailed_records: 'Detailed records'
        },
        charts: {
          body_temperature: 'Body temperature',
          environment_temperature: 'Environment temperature',
          body_vs_environment_difference: 'Body vs environment difference',
          activity_by_sound: 'Activity level by sound'
        },
        summary: {
          avg_temp: 'Avg. temp.',
          avg_activity: 'Avg. activity'
        },
        records: {
          body_temp: '🌡️',
          env_temp: '🏠',
          sound: '🔊'
        },
        tips: {
          temperature: {
            low: 'It may be low: light coat and measure again in 10–15 min.',
            stable: 'It looks stable. Keep water and check the history.',
            a_bit_high: 'A little elevated: rest + water and measure again in 10–15 min.',
            high: 'Elevated: cool place, no exercise. If there are symptoms, consult.',
            very_high: 'Very elevated: cool place + water. If it continues or there are symptoms, consult.'
          },
          activity: {
            rest: 'Normal at rest.',
            normal_high: 'Normal/high activity.',
            high: 'If it stays high, check stress/noise or discomfort.'
          }
        }
      },
      collarAlerts: {
        title: 'Collar Alerts',
        empty: 'There are no recorded alerts. Your pet is fine.',
        labels: {
          temperature: '🌡️',
          pulse: '💓',
          date: '📅'
        },
        alerts: {
          load_error_web: 'Error loading alerts',
          load_error_native: 'The alerts could not be loaded.'
        }
      },
      collarNotifications: {
        title_critical: 'Critical collar alert',
        title_default: 'Collar alert',

        body_temp_low: 'Body temperature is very low ({{value}} °C). Check your pet now.',
        body_temp_high: 'Body temperature is very high ({{value}} °C). Check your pet now.',
        body_sound_high: 'Very high activity or distress detected ({{value}}%). Check your pet now.',
        body_default: 'A critical condition was detected.',

        message_temp_low: 'Very low body temperature detected: {{value}} °C',
        message_temp_high: 'Very high body temperature detected: {{value}} °C',
        message_sound_high: 'Very high activity or distress detected: {{value}}%',
        message_default: 'Critical condition detected.',

        labels: {
          pet_temperature: 'Pet temperature',
          environment_temperature: 'Environment temperature',
          activity_sound: 'Activity / sound',
        }
      }
    },
  },
};

i18n.use(initReactI18next).init({
  compatibilityJSON: 'v3',
  resources,
  lng: 'es',
  fallbackLng: 'es',
  interpolation: {
    escapeValue: false,
  },
  returnNull: false,
});

export default i18n;