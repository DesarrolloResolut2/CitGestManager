// Función para crear los centros CIT
import { type InsertCITCenter } from "@shared/schema";

export function createCITCenters(createCenterFunction: (center: InsertCITCenter) => Promise<any>) {
  // CIT Teruel
  createCenterFunction({
    name: "CIT Teruel",
    mission: "Potenciar la innovación territorial en la zona de Teruel",
    vision: "Ser un referente de desarrollo territorial sostenible y lucha contra la despoblación",
    objectives: "Mejorar la calidad de vida, desarrollar tecnologías apropiadas, fortalecer capacidades locales",
    location: "Teruel, Aragón",
    contactEmail: "citteruel@citgest.org",
    contactPhone: "+34 978 345 678",
    latitude: "40.3456",
    longitude: "-1.1065",
    demographicData: {
      poblacion_total: 142368,
      densidad: 9.1,
      poblacion_rural: "68%",
      envejecimiento: "32%",
      despoblacion_anual: "-1.8%"
    },
    economicData: {
      pib_per_capita: "19.800€",
      tasa_paro: "11.3%",
      sectores: {
        agricultura: "12%",
        industria: "18%",
        construccion: "8%",
        servicios: "62%"
      },
      empresas_innovadoras: 87
    },
    infrastructureData: {
      km_carreteras: 3245,
      hospitales: 3,
      centros_educativos: 78,
      cobertura_internet: "86%"
    },
    associativeData: {
      asociaciones_vecinales: 45,
      cooperativas: 23,
      fundaciones: 12,
      grupos_accion_local: 7
    },
    workLines: "Despoblación, Turismo sostenible, Digitalización",
    allianceCount: 4,
    teamSize: 8,
    status: "active"
  });
  
  // CIT Lab Badajoz
  createCenterFunction({
    name: "CIT Lab Badajoz",
    mission: "Impulsar la innovación territorial mediante tecnologías emergentes y participación ciudadana",
    vision: "Convertir a Badajoz en un referente europeo de innovación social y tecnológica con enfoque rural",
    objectives: "Digitalizar servicios rurales, fortalecer el emprendimiento local, impulsar nuevas cadenas de valor en agroalimentación",
    location: "Badajoz, Extremadura",
    contactEmail: "citlabbadajoz@citgest.org",
    contactPhone: "+34 924 567 890",
    latitude: "38.8786",
    longitude: "-6.9701",
    demographicData: {
      poblacion_total: 681759,
      densidad: 31.2,
      poblacion_rural: "42%",
      envejecimiento: "25%",
      despoblacion_anual: "-0.5%"
    },
    economicData: {
      pib_per_capita: "18.200€",
      tasa_paro: "17.5%",
      sectores: {
        agricultura: "15%",
        industria: "13%",
        construccion: "9%",
        servicios: "63%"
      },
      empresas_innovadoras: 134
    },
    infrastructureData: {
      km_carreteras: 8965,
      hospitales: 15,
      centros_educativos: 342,
      cobertura_internet: "94%"
    },
    associativeData: {
      asociaciones_vecinales: 112,
      cooperativas: 78,
      fundaciones: 34,
      grupos_accion_local: 12
    },
    workLines: "Agricultura de precisión, Turismo experiencial, Innovación social",
    allianceCount: 6,
    teamSize: 7,
    status: "active"
  });
  
  // CIT Circular FAB Cáceres
  createCenterFunction({
    name: "CIT Circular FAB Cáceres",
    mission: "Promover el desarrollo sostenible y la economía circular en la provincia de Cáceres",
    vision: "Transformar Cáceres en un territorio de referencia en economía circular y desarrollo regenerativo",
    objectives: "Impulsar proyectos de bioeconomía, implementar soluciones basadas en la naturaleza, desarrollar nuevos modelos de negocio circulares",
    location: "Cáceres, Extremadura",
    contactEmail: "citcircular@citgest.org",
    contactPhone: "+34 927 456 789",
    latitude: "39.4752",
    longitude: "-6.3725",
    demographicData: {
      poblacion_total: 397320,
      densidad: 20.8,
      poblacion_rural: "55%",
      envejecimiento: "28%",
      despoblacion_anual: "-0.9%"
    },
    economicData: {
      pib_per_capita: "17.900€",
      tasa_paro: "16.8%",
      sectores: {
        agricultura: "18%",
        industria: "11%",
        construccion: "8%",
        servicios: "63%"
      },
      empresas_innovadoras: 65
    },
    infrastructureData: {
      km_carreteras: 4321,
      hospitales: 6,
      centros_educativos: 120,
      cobertura_internet: "88%"
    },
    associativeData: {
      asociaciones_vecinales: 56,
      cooperativas: 32,
      fundaciones: 14,
      grupos_accion_local: 8
    },
    workLines: "Economía circular, Bioeconomía, Fabricación digital",
    allianceCount: 5,
    teamSize: 8,
    status: "active"
  });
  
  // CIT León Sostenible
  createCenterFunction({
    name: "CIT León Sostenible",
    mission: "Impulsar la sostenibilidad y la transición ecológica a través de la innovación territorial",
    vision: "Convertir a León en un territorio líder en sostenibilidad y cohesión territorial",
    objectives: "Desarrollar soluciones de movilidad sostenible, impulsar la producción agroalimentaria de calidad, fomentar el emprendimiento verde",
    location: "León, Castilla y León",
    contactEmail: "citleon@citgest.org",
    contactPhone: "+34 987 678 901",
    latitude: "42.5987",
    longitude: "-5.5671",
    demographicData: {
      poblacion_total: 456580,
      densidad: 30.5,
      poblacion_rural: "38%",
      envejecimiento: "27%",
      despoblacion_anual: "-1.1%"
    },
    economicData: {
      pib_per_capita: "22.100€",
      tasa_paro: "13.2%",
      sectores: {
        agricultura: "10%",
        industria: "18%",
        construccion: "8%",
        servicios: "64%"
      },
      empresas_innovadoras: 95
    },
    infrastructureData: {
      km_carreteras: 4875,
      hospitales: 8,
      centros_educativos: 185,
      cobertura_internet: "91%"
    },
    associativeData: {
      asociaciones_vecinales: 72,
      cooperativas: 35,
      fundaciones: 21,
      grupos_accion_local: 9
    },
    workLines: "Transición ecológica, Producción agroalimentaria sostenible, Economía social",
    allianceCount: 7,
    teamSize: 9,
    status: "active"
  });
  
  // CIT Cédula de Innovación Terres de LLeida
  createCenterFunction({
    name: "CIT Cédula de Innovación Terres de LLeida",
    mission: "Dinamizar la innovación en las zonas rurales de Lleida mediante soluciones inteligentes y participativas",
    vision: "Establecer un ecosistema de innovación rural reconocido internacionalmente",
    objectives: "Desarrollar una agricultura inteligente y sostenible, fortalecer el turismo rural, impulsar la innovación social",
    location: "Lleida, Cataluña",
    contactEmail: "citleida@citgest.org",
    contactPhone: "+34 973 789 012",
    latitude: "41.6173",
    longitude: "0.6226",
    demographicData: {
      poblacion_total: 438428,
      densidad: 36.6,
      poblacion_rural: "45%",
      envejecimiento: "22%",
      despoblacion_anual: "-0.3%"
    },
    economicData: {
      pib_per_capita: "28.400€",
      tasa_paro: "9.8%",
      sectores: {
        agricultura: "17%",
        industria: "19%",
        construccion: "8%",
        servicios: "56%"
      },
      empresas_innovadoras: 112
    },
    infrastructureData: {
      km_carreteras: 3945,
      hospitales: 9,
      centros_educativos: 210,
      cobertura_internet: "93%"
    },
    associativeData: {
      asociaciones_vecinales: 64,
      cooperativas: 48,
      fundaciones: 19,
      grupos_accion_local: 11
    },
    workLines: "Agrotecnología, Turismo rural, Smart rural",
    allianceCount: 9,
    teamSize: 10,
    status: "active"
  });
  
  // CIT Hèpic Val d'Aran
  createCenterFunction({
    name: "CIT Hèpic Val d'Aran",
    mission: "Potenciar la innovación en zonas de montaña y preservar el patrimonio cultural y natural único",
    vision: "Ser referente en desarrollo sostenible de zonas de montaña a nivel europeo",
    objectives: "Implementar soluciones innovadoras para el turismo de montaña, preservar el patrimonio cultural, desarrollar estrategias de adaptación al cambio climático",
    location: "Val d'Aran, Cataluña",
    contactEmail: "cithepic@citgest.org",
    contactPhone: "+34 973 654 321",
    latitude: "42.7080",
    longitude: "0.7950",
    demographicData: {
      poblacion_total: 10175,
      densidad: 15.8,
      poblacion_rural: "85%",
      envejecimiento: "19%",
      despoblacion_anual: "-0.1%"
    },
    economicData: {
      pib_per_capita: "32.100€",
      tasa_paro: "7.5%",
      sectores: {
        agricultura: "5%",
        industria: "10%",
        construccion: "12%",
        servicios: "73%"
      },
      empresas_innovadoras: 28
    },
    infrastructureData: {
      km_carreteras: 295,
      hospitales: 1,
      centros_educativos: 12,
      cobertura_internet: "85%"
    },
    associativeData: {
      asociaciones_vecinales: 15,
      cooperativas: 8,
      fundaciones: 6,
      grupos_accion_local: 2
    },
    workLines: "Turismo sostenible, Preservación cultural, Adaptación al cambio climático",
    allianceCount: 4,
    teamSize: 6,
    status: "active"
  });
  
  // CIT Soria
  createCenterFunction({
    name: "CIT Soria",
    mission: "Combatir la despoblación a través de la innovación territorial y la atracción de talento",
    vision: "Transformar Soria en un laboratorio vivo de soluciones innovadoras contra la despoblación",
    objectives: "Mejorar la conectividad territorial, atraer talento y nuevos pobladores, impulsar la bioeconomía forestal",
    location: "Soria, Castilla y León",
    contactEmail: "citsoria@citgest.org",
    contactPhone: "+34 975 234 567",
    latitude: "41.7636",
    longitude: "-2.4638",
    demographicData: {
      poblacion_total: 88884,
      densidad: 8.6,
      poblacion_rural: "72%",
      envejecimiento: "31%",
      despoblacion_anual: "-1.2%"
    },
    economicData: {
      pib_per_capita: "23.700€",
      tasa_paro: "10.1%",
      sectores: {
        agricultura: "11%",
        industria: "21%",
        construccion: "7%",
        servicios: "61%"
      },
      empresas_innovadoras: 45
    },
    infrastructureData: {
      km_carreteras: 1865,
      hospitales: 2,
      centros_educativos: 54,
      cobertura_internet: "82%"
    },
    associativeData: {
      asociaciones_vecinales: 38,
      cooperativas: 15,
      fundaciones: 9,
      grupos_accion_local: 5
    },
    workLines: "Repoblación, Bosques sostenibles, Emprendimiento rural",
    allianceCount: 6,
    teamSize: 7,
    status: "active"
  });
  
  // CIT Cuenca
  createCenterFunction({
    name: "CIT Cuenca",
    mission: "Revitalizar zonas rurales a través de la innovación y la participación comunitaria",
    vision: "Posicionar Cuenca como territorio innovador que aprovecha sus recursos naturales de forma sostenible",
    objectives: "Desarrollar productos forestales innovadores, potenciar el turismo de naturaleza, crear comunidades energéticas",
    location: "Cuenca, Castilla-La Mancha",
    contactEmail: "citcuenca@citgest.org",
    contactPhone: "+34 969 345 678",
    latitude: "40.0718",
    longitude: "-2.1343",
    demographicData: {
      poblacion_total: 198781,
      densidad: 11.7,
      poblacion_rural: "62%",
      envejecimiento: "29%",
      despoblacion_anual: "-1.4%"
    },
    economicData: {
      pib_per_capita: "20.100€",
      tasa_paro: "15.8%",
      sectores: {
        agricultura: "14%",
        industria: "16%",
        construccion: "9%",
        servicios: "61%"
      },
      empresas_innovadoras: 52
    },
    infrastructureData: {
      km_carreteras: 2235,
      hospitales: 3,
      centros_educativos: 87,
      cobertura_internet: "83%"
    },
    associativeData: {
      asociaciones_vecinales: 44,
      cooperativas: 19,
      fundaciones: 8,
      grupos_accion_local: 5
    },
    workLines: "Turismo de naturaleza, Productos forestales, Energías renovables",
    allianceCount: 5,
    teamSize: 6,
    status: "active"
  });
  
  // CIT Jaén
  createCenterFunction({
    name: "CIT Jaén",
    mission: "Transformar Jaén a través de la innovación en el sector oleícola y el patrimonio cultural",
    vision: "Consolidar a Jaén como referente mundial en innovación oleícola y turismo de interior",
    objectives: "Desarrollar nuevos productos y aplicaciones del aceite de oliva, impulsar el oleoturismo, potenciar el patrimonio cultural",
    location: "Jaén, Andalucía",
    contactEmail: "citjaen@citgest.org",
    contactPhone: "+34 953 456 789",
    latitude: "37.7687",
    longitude: "-3.7890",
    demographicData: {
      poblacion_total: 631381,
      densidad: 47.2,
      poblacion_rural: "40%",
      envejecimiento: "24%",
      despoblacion_anual: "-0.6%"
    },
    economicData: {
      pib_per_capita: "19.200€",
      tasa_paro: "21.3%",
      sectores: {
        agricultura: "20%",
        industria: "12%",
        construccion: "7%",
        servicios: "61%"
      },
      empresas_innovadoras: 87
    },
    infrastructureData: {
      km_carreteras: 4532,
      hospitales: 7,
      centros_educativos: 245,
      cobertura_internet: "89%"
    },
    associativeData: {
      asociaciones_vecinales: 85,
      cooperativas: 64,
      fundaciones: 18,
      grupos_accion_local: 9
    },
    workLines: "Innovación oleícola, Oleoturismo, Patrimonio cultural",
    allianceCount: 8,
    teamSize: 9,
    status: "active"
  });
  
  // CIT Alto Aragón
  createCenterFunction({
    name: "CIT Alto Aragón",
    mission: "Impulsar el desarrollo sostenible de zonas de montaña y la innovación rural",
    vision: "Posicionar el Alto Aragón como modelo de desarrollo territorial sostenible",
    objectives: "Potenciar el turismo de aventura sostenible, valorizar productos agroalimentarios locales, implementar soluciones TIC para la vida rural",
    location: "Huesca, Aragón",
    contactEmail: "citaltoaragon@citgest.org",
    contactPhone: "+34 974 567 890",
    latitude: "42.1362",
    longitude: "-0.4086",
    demographicData: {
      poblacion_total: 220461,
      densidad: 14.1,
      poblacion_rural: "52%",
      envejecimiento: "26%",
      despoblacion_anual: "-0.8%"
    },
    economicData: {
      pib_per_capita: "24.500€",
      tasa_paro: "10.5%",
      sectores: {
        agricultura: "11%",
        industria: "17%",
        construccion: "10%",
        servicios: "62%"
      },
      empresas_innovadoras: 65
    },
    infrastructureData: {
      km_carreteras: 2845,
      hospitales: 4,
      centros_educativos: 96,
      cobertura_internet: "87%"
    },
    associativeData: {
      asociaciones_vecinales: 54,
      cooperativas: 28,
      fundaciones: 12,
      grupos_accion_local: 6
    },
    workLines: "Turismo de aventura, Productos locales, TIC para zonas rurales",
    allianceCount: 7,
    teamSize: 8,
    status: "active"
  });
  
  // CIT Valencia
  createCenterFunction({
    name: "CIT Valencia",
    mission: "Integrar zonas urbanas y rurales a través de soluciones de innovación territorial",
    vision: "Convertir a Valencia en modelo de conexión campo-ciudad",
    objectives: "Desarrollar cadenas cortas de distribución agroalimentaria, potenciar la biodiversidad en entornos periurbanos, implementar soluciones de movilidad sostenible",
    location: "Valencia, Comunidad Valenciana",
    contactEmail: "citvalencia@citgest.org",
    contactPhone: "+34 961 678 901",
    latitude: "39.4699",
    longitude: "-0.3774",
    demographicData: {
      poblacion_total: 2559417,
      densidad: 237.3,
      poblacion_rural: "15%",
      envejecimiento: "22%",
      despoblacion_anual: "+0.2%"
    },
    economicData: {
      pib_per_capita: "23.800€",
      tasa_paro: "14.3%",
      sectores: {
        agricultura: "4%",
        industria: "18%",
        construccion: "8%",
        servicios: "70%"
      },
      empresas_innovadoras: 245
    },
    infrastructureData: {
      km_carreteras: 7850,
      hospitales: 21,
      centros_educativos: 685,
      cobertura_internet: "97%"
    },
    associativeData: {
      asociaciones_vecinales: 187,
      cooperativas: 92,
      fundaciones: 57,
      grupos_accion_local: 14
    },
    workLines: "Conexión campo-ciudad, Agroinnovación, Movilidad sostenible",
    allianceCount: 10,
    teamSize: 12,
    status: "active"
  });
  
  // CIT Navarra
  createCenterFunction({
    name: "CIT Navarra",
    mission: "Promover la innovación territorial y la cohesión en zonas urbanas y rurales",
    vision: "Hacer de Navarra un territorio cohesionado e innovador, con equilibrio urbano-rural",
    objectives: "Impulsar la transición energética con base social, potenciar el emprendimiento verde, desarrollar soluciones para servicios rurales digitales",
    location: "Pamplona, Navarra",
    contactEmail: "citnavarra@citgest.org",
    contactPhone: "+34 948 789 012",
    latitude: "42.8170",
    longitude: "-1.6432",
    demographicData: {
      poblacion_total: 661537,
      densidad: 63.7,
      poblacion_rural: "30%",
      envejecimiento: "21%",
      despoblacion_anual: "+0.3%"
    },
    economicData: {
      pib_per_capita: "32.700€",
      tasa_paro: "8.9%",
      sectores: {
        agricultura: "4%",
        industria: "29%",
        construccion: "7%",
        servicios: "60%"
      },
      empresas_innovadoras: 178
    },
    infrastructureData: {
      km_carreteras: 3965,
      hospitales: 11,
      centros_educativos: 265,
      cobertura_internet: "95%"
    },
    associativeData: {
      asociaciones_vecinales: 92,
      cooperativas: 45,
      fundaciones: 31,
      grupos_accion_local: 8
    },
    workLines: "Transición energética, Emprendimiento verde, Servicios rurales digitales",
    allianceCount: 9,
    teamSize: 10,
    status: "active"
  });
}