import { StyleSheet, Platform } from 'react-native';

const palette = {
  light: {
    container: '#f4f7f9',
    surface: '#ffffff',
    surfaceSoft: '#f0fdfa',
    surfaceMuted: '#f3f4f6',
    text: '#1f2937',
    textSecondary: '#6b7280',
    textSoft: '#64748b',
    border: '#f3f4f6',
    borderStrong: '#42a8a1',
    handle: '#d1d5db',
    overlay: 'rgba(255, 255, 255, 0.95)',
    blueSoft: '#dbeafe',
    redSoft: '#fecaca',
  },
  dark: {
    container: '#0f172a',
    surface: '#1e293b',
    surfaceSoft: '#0f2f33',
    surfaceMuted: '#334155',
    text: '#f1f5f9',
    textSecondary: '#cbd5e1',
    textSoft: '#94a3b8',
    border: '#334155',
    borderStrong: '#42a8a1',
    handle: '#475569',
    overlay: 'rgba(30, 41, 59, 0.95)',
    blueSoft: '#1e3a8a',
    redSoft: '#7f1d1d',
  },
};

export default function createStyles(isDark = false) {
  const c = isDark ? palette.dark : palette.light;

  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: c.container,
    },

    map: {
      flex: 1,
    },

    centered: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: c.container,
      paddingHorizontal: 20,
    },

    loadingText: {
      marginTop: 15,
      fontSize: 16,
      color: c.textSoft,
      textAlign: 'center',
      fontWeight: '500',
    },

    loadingIndicator: {
      paddingVertical: 20,
    },

    headerControls: {
      position: 'absolute',
      left: 16,
      right: 16,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      zIndex: 1000,
    },

    backButton: {
      backgroundColor: c.overlay,
      borderRadius: 25,
      padding: 12,
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.15,
          shadowRadius: 4,
        },
        android: {
          elevation: 4,
        },
      }),
    },

    rightControls: {
      alignItems: 'flex-end',
      gap: 10,
    },

    mapTypeButton: {
      backgroundColor: c.overlay,
      borderRadius: 20,
      paddingHorizontal: 12,
      paddingVertical: 8,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.15,
          shadowRadius: 4,
        },
        android: {
          elevation: 4,
        },
      }),
    },

    mapTypeText: {
      fontSize: 12,
      color: c.text,
      fontWeight: '500',
    },

    filtros: {
      flexDirection: 'row',
      backgroundColor: c.overlay,
      borderRadius: 20,
      padding: 4,
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.15,
          shadowRadius: 4,
        },
        android: {
          elevation: 4,
        },
      }),
    },

    filtroBtn: {
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 16,
      marginHorizontal: 2,
    },

    filtroActivo: {
      backgroundColor: '#42a8a1',
    },

    filtroTxt: {
      fontSize: 12,
      color: c.textSoft,
      fontWeight: '500',
    },

    filtroTxtActivo: {
      color: '#ffffff',
      fontWeight: '600',
    },

    bottomSheet: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      backgroundColor: c.surface,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      paddingHorizontal: 20,
      paddingTop: 8,
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.18,
          shadowRadius: 8,
        },
        android: {
          elevation: 8,
        },
      }),
    },

    dragHandle: {
      width: 40,
      height: 4,
      backgroundColor: c.handle,
      borderRadius: 2,
      alignSelf: 'center',
      marginBottom: 10,
    },

    headerRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 8,
      marginBottom: 12,
    },

    listHeader: {
      fontSize: 18,
      fontWeight: '700',
      color: c.text,
      flex: 1,
    },

    togglePanelButton: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: c.surfaceMuted,
      justifyContent: 'center',
      alignItems: 'center',
      marginLeft: 8,
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.1,
          shadowRadius: 2,
        },
        android: {
          elevation: 2,
        },
      }),
    },

    refreshButton: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: c.blueSoft,
      justifyContent: 'center',
      alignItems: 'center',
      marginLeft: 8,
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.1,
          shadowRadius: 2,
        },
        android: {
          elevation: 2,
        },
      }),
    },

    clearRouteButton: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: c.redSoft,
      justifyContent: 'center',
      alignItems: 'center',
      marginLeft: 8,
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.1,
          shadowRadius: 2,
        },
        android: {
          elevation: 2,
        },
      }),
    },

    selectedClinicaContainer: {
      backgroundColor: c.surfaceSoft,
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
      borderLeftWidth: 4,
      borderLeftColor: '#42a8a1',
    },

    selectedClinicaInfo: {
      marginBottom: 12,
    },

    selectedClinicaName: {
      fontSize: 18,
      fontWeight: '700',
      color: c.text,
      marginBottom: 6,
    },

    selectedClinicaAddress: {
      fontSize: 14,
      color: c.textSecondary,
      marginBottom: 8,
      lineHeight: 20,
    },

    phoneContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: c.surface,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderRadius: 8,
      alignSelf: 'flex-start',
      marginBottom: 8,
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.1,
          shadowRadius: 2,
        },
        android: {
          elevation: 1,
        },
      }),
    },

    phoneText: {
      fontSize: 14,
      color: '#10b981',
      fontWeight: '500',
    },

    routeInfoContainer: {
      backgroundColor: c.surface,
      borderRadius: 8,
      padding: 8,
      marginTop: 4,
      alignSelf: 'flex-start',
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.1,
          shadowRadius: 2,
        },
        android: {
          elevation: 1,
        },
      }),
    },

    routeInfoText: {
      fontSize: 14,
      color: c.text,
      fontWeight: '500',
    },

    transportLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: c.text,
      marginBottom: 8,
    },

    transportModes: {
      flexDirection: 'row',
      flexWrap: 'nowrap',
      gap: 6,
      marginBottom: 12,
    },

    transportBtn: {
      flex: 1,
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 3,
      paddingHorizontal: 4,
      paddingVertical: 8,
      borderRadius: 12,
      backgroundColor: c.surface,
      borderWidth: 1.5,
      borderColor: c.border,
      minWidth: 0,
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.1,
          shadowRadius: 2,
        },
        android: {
          elevation: 1,
        },
      }),
    },

    transportText: {
      fontSize: 10,
      fontWeight: '600',
      color: c.textSecondary,
      textAlign: 'center',
    },

    loadingRouteContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      paddingVertical: 8,
      paddingHorizontal: 12,
      backgroundColor: c.surface,
      borderRadius: 8,
      alignSelf: 'flex-start',
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.1,
          shadowRadius: 2,
        },
        android: {
          elevation: 1,
        },
      }),
    },

    loadingRouteText: {
      fontSize: 14,
      color: '#42a8a1',
      fontStyle: 'italic',
    },

    lista: {
      flex: 1,
      paddingTop: 8,
    },

    card: {
      backgroundColor: c.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      flexDirection: 'row',
      alignItems: 'center',
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        },
        android: {
          elevation: 2,
        },
      }),
      borderWidth: 1,
      borderColor: c.border,
    },

    cardSelected: {
      borderColor: '#42a8a1',
      borderWidth: 2,
      backgroundColor: c.surfaceSoft,
    },

    iconContainer: {
      backgroundColor: c.surfaceSoft,
      borderRadius: 25,
      padding: 12,
      marginRight: 12,
      alignItems: 'center',
      justifyContent: 'center',
    },

    cardContent: {
      flex: 1,
      gap: 4,
    },

    nombre: {
      fontSize: 16,
      fontWeight: '600',
      color: c.text,
      marginBottom: 2,
    },

    dato: {
      fontSize: 14,
      color: c.textSecondary,
      marginBottom: 4,
    },

    telefonoContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
    },

    telefono: {
      fontSize: 12,
      color: '#10b981',
      fontWeight: '500',
    },

    routeIconButton: {
      padding: 8,
      borderRadius: 20,
      backgroundColor: c.surfaceSoft,
      marginLeft: 8,
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.1,
          shadowRadius: 2,
        },
        android: {
          elevation: 1,
        },
      }),
    },

    callout: {
      minWidth: 200,
      maxWidth: 250,
    },

    calloutContainer: {
      padding: 8,
      gap: 4,
      backgroundColor: c.surface,
      borderRadius: 8,
      ...Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        },
        android: {
          elevation: 2,
        },
      }),
    },

    calloutTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: c.text,
    },

    calloutDescription: {
      fontSize: 12,
      color: c.textSecondary,
    },

    calloutPhone: {
      fontSize: 12,
      color: '#10b981',
      fontWeight: '500',
    },

    calloutActionText: {
      fontSize: 11,
      color: '#42a8a1',
      fontStyle: 'italic',
      marginTop: 2,
    },

    errorContainer: {
      alignItems: 'center',
      paddingVertical: 40,
      gap: 12,
    },

    errorText: {
      fontSize: 16,
      color: c.textSecondary,
      textAlign: 'center',
    },

    retryButton: {
      backgroundColor: '#42a8a1',
      borderRadius: 20,
      paddingHorizontal: 20,
      paddingVertical: 10,
      marginTop: 8,
      ...Platform.select({
        ios: {
          shadowColor: '#42a8a1',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.3,
          shadowRadius: 4,
        },
        android: {
          elevation: 4,
        },
      }),
    },

    retryText: {
      color: '#ffffff',
      fontSize: 14,
      fontWeight: '600',
    },
  });
}