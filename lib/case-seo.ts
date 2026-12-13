/*
 * Titel en beschrijving voor Google per casepagina. De titel blijft onder 60 tekens (met " | W3BVISION"),
 * de beschrijving onder 155, want daarna kapt Google af. Ontbreekt een case hier, dan valt de pagina terug
 * op de kop en de intro van de case.
 */
export const CASE_SEO: Record<string, { title: string; description?: string }> = {
  "taxi-bornem": {
    title: "Taxi Bornem: online ritaanvragen",
  },
  primelabs: {
    title: "Primelabs: drone-inspecties, helder in beeld",
  },
  "ay-gold": {
    title: "Ay Gold: bestellingen en betalingen",
  },
  "bloem-en-belofte": {
    title: "Bloem & Belofte: decor, ook online",
    description:
      "Een website voor decoratie-atelier Bloem & Belofte uit Puurs, met een Decor Studio waarin je zelf je decor samenstelt voor je feest.",
  },
  "bloem-en-belofte/decor-studio": {
    title: "Decor Studio van Bloem & Belofte",
    description:
      "Stel stuk voor stuk je decor samen en zie met AI hoe je feest eruit zal zien. Je ontwerp gaat automatisch mee met je offerteaanvraag.",
  },
  futsalytix: {
    title: "Futsalytix: een app voor zaalvoetbal",
    description:
      "De website van Futsalytix legt uit hoe de app je zaalvoetbalmatch filmt en er highlights, statistieken en een live scorebord van maakt.",
  },
  vteck: {
    title: "Vteck: aluminium veranda’s, strak online",
    description:
      "Een nieuwe website voor Vteck uit Bornem: veranda’s, terrasoverkappingen en carports, met een visualiser voor een veranda op je eigen woning.",
  },
  "vteck/visualiser": {
    title: "Vteck 3D-visualiser: je veranda vooraf zien",
    description:
      "Zet in vier stappen een 3D-veranda op een foto van je eigen woning. Je ontwerp gaat vanzelf mee met je offerteaanvraag bij Vteck.",
  },
};
