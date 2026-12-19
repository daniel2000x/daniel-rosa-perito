// Último conjunto confirmado, usado enquanto o DR Radar está indisponível.
export const initialAppointments = {
  CE: {"Fortaleza": 1, "Ipaumirim": 1, "Itapipoca": 1},
  DF: {"Ceilândia": 2},
  PE: {"Olinda": 1},
  RJ: {"Duque de Caxias": 1, "São João de Meriti": 1},
  RO: {"Porto Velho": 1},
  SC: {"Mafra": 1},
  SE: {
    "Aquidabã": 1,
    "Aracaju": 5,
    "Indiaroba": 1,
    "Itabaiana": 1,
    "Itabaianinha": 31,
    "Itaporanga D'Ajuda": 25,
    "Japaratuba": 1,
    "Neópolis": 1,
    "Poço Verde": 1,
    "São Domingos": 1,
    "Simão Dias": 1,
    "Socorro": 7,
    "Tobias Barreto": 1,
    "Umbaúba": 1,
  },
}

export const stateNames = {
  AC: 'Acre',
  AL: 'Alagoas',
  AP: 'Amapá',
  AM: 'Amazonas',
  BA: 'Bahia',
  CE: 'Ceará',
  DF: 'Distrito Federal',
  ES: 'Espírito Santo',
  GO: 'Goiás',
  MA: 'Maranhão',
  MT: 'Mato Grosso',
  MS: 'Mato Grosso do Sul',
  MG: 'Minas Gerais',
  PA: 'Pará',
  PB: 'Paraíba',
  PR: 'Paraná',
  PE: 'Pernambuco',
  PI: 'Piauí',
  RJ: 'Rio de Janeiro',
  RN: 'Rio Grande do Norte',
  RS: 'Rio Grande do Sul',
  RO: 'Rondônia',
  RR: 'Roraima',
  SC: 'Santa Catarina',
  SP: 'São Paulo',
  SE: 'Sergipe',
  TO: 'Tocantins',
}

// O HTML inicial e a sincronização do Radar usam a mesma contagem.
export function coverageTotals(appointments) {
  const states = Object.values(appointments)
  const counts = states.flatMap(cities => Object.values(cities))
  return [counts.reduce((sum, n) => sum + n, 0), counts.length, states.length]
}
