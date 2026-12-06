import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  RailwayAnnouncementPlayer,
  buildRailwayAudioSequence,
  getSecurityAlertAudioClip,
  hasSecurityAlertAudio,
  COMMERCIAL_ADS,
} from '../utils/announcementAudioEngine';
import RailwayLedClock from './RailwayLedClock';
import StationTaddbBoard from './StationTaddbBoard';
import StationCommercialAndQrPanel from './StationCommercialAndQrPanel';

const RAILWAY_TRAINS = [
  // 1. Telangana Express (HYB ⇄ NDLS)
  {
    no: '12723',
    name: 'Telangana Express',
    trainKey: 'telangana_express',
    from: 'HYB (Hyderabad)',
    to: 'NDLS (New Delhi)',
    fromKey: 'hyderabad',
    toKey: 'new_delhi',
    type: 'Superfast',
    platform: 'PF 1',
    sta: '06:45',
    via: ['Secunderabad (SC)', 'Bhopal (BPL)', 'Hazrat Nizamuddin (NZM)'],
    divertedVia: ['Bhopal (BPL)', 'Hazrat Nizamuddin (NZM)'],
    coaches: ['ENG', 'SLR', 'GS', 'GS', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'A1', 'A2', 'H1', 'GS', 'SLR'],
  },
  {
    no: '12724',
    name: 'Telangana Express',
    trainKey: 'telangana_express',
    from: 'NDLS (New Delhi)',
    to: 'HYB (Hyderabad)',
    fromKey: 'new_delhi',
    toKey: 'hyderabad',
    type: 'Superfast',
    platform: 'PF 4',
    sta: '16:00',
    via: ['Bhopal (BPL)', 'Secunderabad (SC)'],
    divertedVia: ['Hazrat Nizamuddin (NZM)', 'Bhopal (BPL)'],
    coaches: ['ENG', 'SLR', 'GS', 'GS', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'A1', 'A2', 'H1', 'GS', 'SLR'],
  },

  // 2. Vande Bharat Express (SC ⇄ VSKP)
  {
    no: '20833',
    name: 'Vande Bharat Express',
    trainKey: 'secunderabad_visakhapatnam_vande_bharat',
    from: 'SC (Secunderabad)',
    to: 'VSKP (Visakhapatnam)',
    fromKey: 'secunderabad',
    toKey: 'visakhapatnam',
    type: 'Vande Bharat',
    platform: 'PF 1',
    sta: '15:00',
    via: ['Vijayawada (BZA)'],
    divertedVia: ['Guntur (GNT)', 'Vijayawada (BZA)'],
    coaches: ['DTC', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'E1', 'E2', 'C7', 'C8', 'C9', 'C10', 'C11', 'C12', 'DTC'],
  },
  {
    no: '20834',
    name: 'Vande Bharat Express',
    trainKey: 'secunderabad_visakhapatnam_vande_bharat',
    from: 'VSKP (Visakhapatnam)',
    to: 'SC (Secunderabad)',
    fromKey: 'visakhapatnam',
    toKey: 'secunderabad',
    type: 'Vande Bharat',
    platform: 'PF 1',
    sta: '05:45',
    via: ['Vijayawada (BZA)'],
    divertedVia: ['Vijayawada (BZA)', 'Guntur (GNT)'],
    coaches: ['DTC', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'E1', 'E2', 'C7', 'C8', 'C9', 'C10', 'C11', 'C12', 'DTC'],
  },

  // 3. Charminar Express (HYB ⇄ TBM)
  {
    no: '12760',
    name: 'Charminar Express',
    trainKey: 'charminar_express',
    from: 'HYB (Hyderabad)',
    to: 'TBM (Tambaram)',
    fromKey: 'hyderabad',
    toKey: 'tambaram',
    type: 'Superfast',
    platform: 'PF 5',
    sta: '18:00',
    via: ['Secunderabad (SC)', 'Vijayawada (BZA)', 'Chennai Central (MAS)'],
    divertedVia: ['Guntur (GNT)', 'Chennai Central (MAS)'],
    coaches: ['ENG', 'SLR', 'GS', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'B1', 'B2', 'B3', 'B4', 'A1', 'A2', 'H1', 'GS', 'SLR'],
  },
  {
    no: '12759',
    name: 'Charminar Express',
    trainKey: 'charminar_express',
    from: 'TBM (Tambaram)',
    to: 'HYB (Hyderabad)',
    fromKey: 'tambaram',
    toKey: 'hyderabad',
    type: 'Superfast',
    platform: 'PF 8',
    sta: '17:30',
    via: ['Chennai Central (MAS)', 'Vijayawada (BZA)', 'Secunderabad (SC)'],
    divertedVia: ['Chennai Central (MAS)', 'Guntur (GNT)'],
    coaches: ['ENG', 'SLR', 'GS', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'B1', 'B2', 'B3', 'B4', 'A1', 'A2', 'H1', 'GS', 'SLR'],
  },

  // 4. Godavari Express (HYB ⇄ VSKP)
  {
    no: '12728',
    name: 'Godavari Express',
    trainKey: 'godavari_express',
    from: 'HYB (Hyderabad)',
    to: 'VSKP (Visakhapatnam)',
    fromKey: 'hyderabad',
    toKey: 'visakhapatnam',
    type: 'Superfast',
    platform: 'PF 2',
    sta: '17:05',
    via: ['Secunderabad (SC)', 'Vijayawada (BZA)'],
    divertedVia: ['Guntur (GNT)', 'Vijayawada (BZA)'],
    coaches: ['ENG', 'SLR', 'GS', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'B1', 'B2', 'B3', 'B4', 'A1', 'A2', 'H1', 'GS', 'SLR'],
  },
  {
    no: '12727',
    name: 'Godavari Express',
    trainKey: 'godavari_express',
    from: 'VSKP (Visakhapatnam)',
    to: 'HYB (Hyderabad)',
    fromKey: 'visakhapatnam',
    toKey: 'hyderabad',
    type: 'Superfast',
    platform: 'PF 1',
    sta: '17:20',
    via: ['Vijayawada (BZA)', 'Secunderabad (SC)'],
    divertedVia: ['Vijayawada (BZA)', 'Guntur (GNT)'],
    coaches: ['ENG', 'SLR', 'GS', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'B1', 'B2', 'B3', 'B4', 'A1', 'A2', 'H1', 'GS', 'SLR'],
  },

  // 5. Gautami Express (LPI ⇄ COA)
  {
    no: '12738',
    name: 'Gautami Express',
    trainKey: 'gautami_express',
    from: 'LPI (Lingampalli)',
    to: 'COA (Kakinada Port)',
    fromKey: 'lingampalli',
    toKey: 'kakinada_port',
    type: 'Superfast',
    platform: 'PF 3',
    sta: '21:15',
    via: ['Secunderabad (SC)', 'Vijayawada (BZA)'],
    divertedVia: ['Guntur (GNT)', 'Vijayawada (BZA)'],
    coaches: ['ENG', 'SLR', 'GS', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'B1', 'B2', 'B3', 'B4', 'A1', 'GS', 'SLR'],
  },
  {
    no: '12737',
    name: 'Gautami Express',
    trainKey: 'gautami_express',
    from: 'COA (Kakinada Port)',
    to: 'LPI (Lingampalli)',
    fromKey: 'kakinada_port',
    toKey: 'lingampalli',
    type: 'Superfast',
    platform: 'PF 1',
    sta: '19:10',
    via: ['Vijayawada (BZA)', 'Secunderabad (SC)'],
    divertedVia: ['Vijayawada (BZA)', 'Guntur (GNT)'],
    coaches: ['ENG', 'SLR', 'GS', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'B1', 'B2', 'B3', 'B4', 'A1', 'GS', 'SLR'],
  },

  // 6. Guntur Secunderabad Intercity (GNT ⇄ SC)
  {
    no: '12705',
    name: 'Guntur Secunderabad Intercity',
    trainKey: 'guntur_secunderabad_intercity',
    from: 'GNT (Guntur)',
    to: 'SC (Secunderabad)',
    fromKey: 'guntur',
    toKey: 'secunderabad',
    type: 'Intercity SF',
    platform: 'PF 4',
    sta: '14:30',
    via: ['Vijayawada (BZA)'],
    divertedVia: ['Hyderabad (HYB)'],
    coaches: ['ENG', 'DL1', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'C1', 'C2', 'DL2'],
  },
  {
    no: '12706',
    name: 'Secunderabad Guntur Intercity',
    trainKey: 'guntur_secunderabad_intercity',
    from: 'SC (Secunderabad)',
    to: 'GNT (Guntur)',
    fromKey: 'secunderabad',
    toKey: 'guntur',
    type: 'Intercity SF',
    platform: 'PF 7',
    sta: '07:45',
    via: ['Vijayawada (BZA)'],
    divertedVia: ['Hyderabad (HYB)'],
    coaches: ['ENG', 'DL1', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'C1', 'C2', 'DL2'],
  },

  // 7. Secunderabad - Repalle Express (SC ⇄ RAL)
  {
    no: '17645',
    name: 'Secunderabad - Repalle Express',
    trainKey: 'secunderabad_repalle_express',
    from: 'SC (Secunderabad)',
    to: 'RAL (Repalle)',
    fromKey: 'secunderabad',
    toKey: 'repalle',
    type: 'Express',
    platform: 'PF 6',
    sta: '12:40',
    via: ['Guntur (GNT)', 'Vijayawada (BZA)'],
    divertedVia: ['Guntur (GNT)'],
    coaches: ['ENG', 'SLR', 'GS', 'GS', 'S1', 'S2', 'S3', 'S4', 'B1', 'GS', 'SLR'],
  },
  {
    no: '17646',
    name: 'Repalle - Secunderabad Express',
    trainKey: 'secunderabad_repalle_express',
    from: 'RAL (Repalle)',
    to: 'SC (Secunderabad)',
    fromKey: 'repalle',
    toKey: 'secunderabad',
    type: 'Express',
    platform: 'PF 1',
    sta: '07:10',
    via: ['Vijayawada (BZA)', 'Guntur (GNT)'],
    divertedVia: ['Guntur (GNT)'],
    coaches: ['ENG', 'SLR', 'GS', 'GS', 'S1', 'S2', 'S3', 'S4', 'B1', 'GS', 'SLR'],
  },

  // 8. Venkatadri Express (KCG ⇄ CTO)
  {
    no: '12797',
    name: 'Venkatadri Express',
    trainKey: 'venkatadri_express',
    from: 'KCG (Kacheguda)',
    to: 'CTO (Chittoor)',
    fromKey: 'kacheguda',
    toKey: 'chittoor',
    type: 'Superfast',
    platform: 'PF 1',
    sta: '20:05',
    via: ['Tirupati (TPTY)'],
    divertedVia: ['Tirupati (TPTY)'],
    coaches: ['ENG', 'SLR', 'GS', 'S1', 'S2', 'S3', 'S4', 'S5', 'B1', 'B2', 'B3', 'A1', 'GS', 'SLR'],
  },
  {
    no: '12798',
    name: 'Venkatadri Express',
    trainKey: 'venkatadri_express',
    from: 'CTO (Chittoor)',
    to: 'KCG (Kacheguda)',
    fromKey: 'chittoor',
    toKey: 'kacheguda',
    type: 'Superfast',
    platform: 'PF 1',
    sta: '17:30',
    via: ['Tirupati (TPTY)'],
    divertedVia: ['Tirupati (TPTY)'],
    coaches: ['ENG', 'SLR', 'GS', 'S1', 'S2', 'S3', 'S4', 'S5', 'B1', 'B2', 'B3', 'A1', 'GS', 'SLR'],
  },

  // 9. Pinakini Express (BZA ⇄ MAS)
  {
    no: '12711',
    name: 'Pinakini Express',
    trainKey: 'pinakini_express',
    from: 'BZA (Vijayawada)',
    to: 'MAS (Chennai Central)',
    fromKey: 'vijayawada',
    toKey: 'mgr_chennai_central',
    type: 'Intercity SF',
    platform: 'PF 1',
    sta: '06:10',
    via: ['Guntur (GNT)'],
    divertedVia: ['Guntur (GNT)'],
    coaches: ['ENG', 'DL1', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'C1', 'C2', 'DL2'],
  },
  {
    no: '12712',
    name: 'Pinakini Express',
    trainKey: 'pinakini_express',
    from: 'MAS (Chennai Central)',
    to: 'BZA (Vijayawada)',
    fromKey: 'mgr_chennai_central',
    toKey: 'vijayawada',
    type: 'Intercity SF',
    platform: 'PF 5',
    sta: '14:10',
    via: ['Guntur (GNT)'],
    divertedVia: ['Guntur (GNT)'],
    coaches: ['ENG', 'DL1', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'C1', 'C2', 'DL2'],
  },

  // 10. Chennai Rajdhani Express (MAS ⇄ NDLS)
  {
    no: '12433',
    name: 'Chennai Rajdhani Express',
    trainKey: 'chennai_rajdhani_express',
    from: 'MAS (Chennai Central)',
    to: 'NDLS (New Delhi)',
    fromKey: 'mgr_chennai_central',
    toKey: 'new_delhi',
    type: 'Rajdhani',
    platform: 'PF 2',
    sta: '06:05',
    via: ['Vijayawada (BZA)', 'Bhopal (BPL)'],
    divertedVia: ['Vijayawada (BZA)', 'Hazrat Nizamuddin (NZM)'],
    coaches: ['ENG', 'EOG', 'B1', 'B2', 'B3', 'B4', 'A1', 'A2', 'H1', 'PC', 'EOG'],
  },
  {
    no: '12434',
    name: 'Chennai Rajdhani Express',
    trainKey: 'chennai_rajdhani_express',
    from: 'NDLS (New Delhi)',
    to: 'MAS (Chennai Central)',
    fromKey: 'new_delhi',
    toKey: 'mgr_chennai_central',
    type: 'Rajdhani',
    platform: 'PF 3',
    sta: '15:35',
    via: ['Bhopal (BPL)', 'Vijayawada (BZA)'],
    divertedVia: ['Hazrat Nizamuddin (NZM)', 'Vijayawada (BZA)'],
    coaches: ['ENG', 'EOG', 'B1', 'B2', 'B3', 'B4', 'A1', 'A2', 'H1', 'PC', 'EOG'],
  },

  // 11. Tamil Nadu Express (MAS ⇄ NDLS)
  {
    no: '12621',
    name: 'Tamil Nadu Express',
    trainKey: 'tamil_nadu_express',
    from: 'MAS (Chennai Central)',
    to: 'NDLS (New Delhi)',
    fromKey: 'mgr_chennai_central',
    toKey: 'new_delhi',
    type: 'Superfast',
    platform: 'PF 4',
    sta: '22:00',
    via: ['Vijayawada (BZA)', 'Bhopal (BPL)'],
    divertedVia: ['Vijayawada (BZA)', 'Hazrat Nizamuddin (NZM)'],
    coaches: ['ENG', 'SLR', 'GS', 'S1', 'S2', 'S3', 'S4', 'S5', 'B1', 'B2', 'B3', 'A1', 'GS', 'SLR'],
  },
  {
    no: '12622',
    name: 'Tamil Nadu Express',
    trainKey: 'tamil_nadu_express',
    from: 'NDLS (New Delhi)',
    to: 'MAS (Chennai Central)',
    fromKey: 'new_delhi',
    toKey: 'mgr_chennai_central',
    type: 'Superfast',
    platform: 'PF 5',
    sta: '21:05',
    via: ['Bhopal (BPL)', 'Vijayawada (BZA)'],
    divertedVia: ['Hazrat Nizamuddin (NZM)', 'Vijayawada (BZA)'],
    coaches: ['ENG', 'SLR', 'GS', 'S1', 'S2', 'S3', 'S4', 'S5', 'B1', 'B2', 'B3', 'A1', 'GS', 'SLR'],
  },

  // 12. Grand Trunk Express (MAS ⇄ NDLS)
  {
    no: '12615',
    name: 'Grand Trunk Express',
    trainKey: 'grand_trunk_express',
    from: 'MAS (Chennai Central)',
    to: 'NDLS (New Delhi)',
    fromKey: 'mgr_chennai_central',
    toKey: 'new_delhi',
    type: 'Superfast',
    platform: 'PF 3',
    sta: '18:50',
    via: ['Vijayawada (BZA)', 'Bhopal (BPL)'],
    divertedVia: ['Vijayawada (BZA)', 'Hazrat Nizamuddin (NZM)'],
    coaches: ['ENG', 'SLR', 'GS', 'S1', 'S2', 'S3', 'S4', 'S5', 'B1', 'B2', 'B3', 'A1', 'GS', 'SLR'],
  },
  {
    no: '12616',
    name: 'Grand Trunk Express',
    trainKey: 'grand_trunk_express',
    from: 'NDLS (New Delhi)',
    to: 'MAS (Chennai Central)',
    fromKey: 'new_delhi',
    toKey: 'mgr_chennai_central',
    type: 'Superfast',
    platform: 'PF 6',
    sta: '16:10',
    via: ['Bhopal (BPL)', 'Vijayawada (BZA)'],
    divertedVia: ['Hazrat Nizamuddin (NZM)', 'Vijayawada (BZA)'],
    coaches: ['ENG', 'SLR', 'GS', 'S1', 'S2', 'S3', 'S4', 'S5', 'B1', 'B2', 'B3', 'A1', 'GS', 'SLR'],
  },

  // 13. Kerala Express (TVC ⇄ NDLS)
  {
    no: '12625',
    name: 'Kerala Express',
    trainKey: 'kerala_express',
    from: 'TVC (Thiruvananthapuram)',
    to: 'NDLS (New Delhi)',
    fromKey: 'thiruvananthapuram_central',
    toKey: 'new_delhi',
    type: 'Superfast',
    platform: 'PF 1',
    sta: '11:15',
    via: ['Chennai Central (MAS)', 'Vijayawada (BZA)', 'Bhopal (BPL)'],
    divertedVia: ['Vijayawada (BZA)', 'Hazrat Nizamuddin (NZM)'],
    coaches: ['ENG', 'SLR', 'GS', 'S1', 'S2', 'S3', 'S4', 'S5', 'B1', 'B2', 'B3', 'A1', 'GS', 'SLR'],
  },
  {
    no: '12626',
    name: 'Kerala Express',
    trainKey: 'kerala_express',
    from: 'NDLS (New Delhi)',
    to: 'TVC (Thiruvananthapuram)',
    fromKey: 'new_delhi',
    toKey: 'thiruvananthapuram_central',
    type: 'Superfast',
    platform: 'PF 2',
    sta: '20:10',
    via: ['Bhopal (BPL)', 'Vijayawada (BZA)', 'Chennai Central (MAS)'],
    divertedVia: ['Hazrat Nizamuddin (NZM)', 'Vijayawada (BZA)'],
    coaches: ['ENG', 'SLR', 'GS', 'S1', 'S2', 'S3', 'S4', 'S5', 'B1', 'B2', 'B3', 'A1', 'GS', 'SLR'],
  },

  // 14. Swarna Jayanti Express (VSKP ⇄ NZM)
  {
    no: '12803',
    name: 'Swarna Jayanti Express',
    trainKey: 'swarna_jayanti_express',
    from: 'VSKP (Visakhapatnam)',
    to: 'NZM (Hazrat Nizamuddin)',
    fromKey: 'visakhapatnam',
    toKey: 'hazrat_nizamuddin',
    type: 'Superfast',
    platform: 'PF 1',
    sta: '08:20',
    via: ['Vijayawada (BZA)', 'Bhopal (BPL)'],
    divertedVia: ['Bhopal (BPL)'],
    coaches: ['ENG', 'SLR', 'GS', 'S1', 'S2', 'S3', 'S4', 'B1', 'B2', 'A1', 'GS', 'SLR'],
  },
  {
    no: '12804',
    name: 'Swarna Jayanti Express',
    trainKey: 'swarna_jayanti_express',
    from: 'NZM (Hazrat Nizamuddin)',
    to: 'VSKP (Visakhapatnam)',
    fromKey: 'hazrat_nizamuddin',
    toKey: 'visakhapatnam',
    type: 'Superfast',
    platform: 'PF 6',
    sta: '05:50',
    via: ['Bhopal (BPL)', 'Vijayawada (BZA)'],
    divertedVia: ['Bhopal (BPL)'],
    coaches: ['ENG', 'SLR', 'GS', 'S1', 'S2', 'S3', 'S4', 'B1', 'B2', 'A1', 'GS', 'SLR'],
  },

  // 15. Varanasi New Delhi Vande Bharat (BSB ⇄ NDLS)
  {
    no: '22435',
    name: 'Varanasi New Delhi Vande Bharat',
    trainKey: 'varanasi_new_delhi_vande_bharat',
    from: 'BSB (Varanasi)',
    to: 'NDLS (New Delhi)',
    fromKey: 'varanasi',
    toKey: 'new_delhi',
    type: 'Vande Bharat',
    platform: 'PF 1',
    sta: '15:00',
    via: [],
    divertedVia: ['Hazrat Nizamuddin (NZM)'],
    coaches: ['DTC', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'E1', 'DTC'],
  },
  {
    no: '22436',
    name: 'New Delhi Varanasi Vande Bharat',
    trainKey: 'varanasi_new_delhi_vande_bharat',
    from: 'NDLS (New Delhi)',
    to: 'BSB (Varanasi)',
    fromKey: 'new_delhi',
    toKey: 'varanasi',
    type: 'Vande Bharat',
    platform: 'PF 1',
    sta: '06:00',
    via: [],
    divertedVia: ['Hazrat Nizamuddin (NZM)'],
    coaches: ['DTC', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'E1', 'DTC'],
  },

  // 16. Bhopal Shatabdi Express (NDLS ⇄ BPL)
  {
    no: '12001',
    name: 'Bhopal Shatabdi Express',
    trainKey: 'bhopal_shatabdi_express',
    from: 'NDLS (New Delhi)',
    to: 'BPL (Bhopal)',
    fromKey: 'new_delhi',
    toKey: 'bhopal',
    type: 'Shatabdi',
    platform: 'PF 1',
    sta: '06:00',
    via: ['Hazrat Nizamuddin (NZM)'],
    divertedVia: ['Hazrat Nizamuddin (NZM)'],
    coaches: ['ENG', 'EOG', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'E1', 'E2', 'EOG'],
  },
  {
    no: '12002',
    name: 'Bhopal Shatabdi Express',
    trainKey: 'bhopal_shatabdi_express',
    from: 'BPL (Bhopal)',
    to: 'NDLS (New Delhi)',
    fromKey: 'bhopal',
    toKey: 'new_delhi',
    type: 'Shatabdi',
    platform: 'PF 1',
    sta: '15:00',
    via: ['Hazrat Nizamuddin (NZM)'],
    divertedVia: ['Hazrat Nizamuddin (NZM)'],
    coaches: ['ENG', 'EOG', 'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'E1', 'E2', 'EOG'],
  },
];

const LIVE_MOVEMENT_PHASES = [
  { id: 'approaching', label: 'Approaching', full: 'Approaching Station' },
  { id: 'arrival', label: 'Arrival', full: 'Train Arrival' },
  { id: 'halting', label: 'Halting', full: 'Halting on Platform' },
  { id: 'departure', label: 'Departure', full: 'Train Departure' },
  { id: 'terminated', label: 'Terminated', full: 'Terminated at Station' },
];

const ALERTS_EXCEPTIONS_PHASES = [
  { id: 'delayed', label: 'Delayed / On Time', full: 'Train Delayed or Running On Time' },
  { id: 'platform_change', label: 'Platform Change', full: 'Platform Change' },
  { id: 'diverted', label: 'Diverted', full: 'Train Diverted' },
  { id: 'cancelled', label: 'Cancelled', full: 'Train Cancelled' },
];

const LANGUAGE_CONFIG = {
  te: { id: 'te', label: 'Telugu', native: 'తెలుగు' },
  ta: { id: 'ta', label: 'Tamil', native: 'தமிழ்' },
  ml: { id: 'ml', label: 'Malayalam', native: 'മലയാളം' },
  hi: { id: 'hi', label: 'Hindi', native: 'हिन्दी' },
  en: { id: 'en', label: 'English', native: 'English' },
};

const doesTrainServeStation = (train, station) => {
  if (!train || !station) return false;
  const code = station.code;
  const matchCode = (str) => {
    if (!str) return false;
    const tokens = str.replace(/[(),]/g, ' ').split(/\s+/);
    return tokens.includes(code);
  };
  if (matchCode(train.from)) return true;
  if (matchCode(train.to)) return true;
  if (train.fromKey === station.audioKey || train.toKey === station.audioKey) return true;
  if ((train.via || []).some((v) => matchCode(v))) return true;
  if ((train.divertedVia || []).some((v) => matchCode(v))) return true;
  return false;
};

const RAILWAY_JUNCTIONS = [
  { id: 'SC', code: 'SC', name: 'Secunderabad Junction', zone: 'SCR', platforms: 10, city: 'Secunderabad', audioKey: 'secunderabad', languages: ['te', 'hi', 'en'], policy: 'Telugu ➔ Hindi ➔ English' },
  { id: 'HYB', code: 'HYB', name: 'Hyderabad Deccan (Nampally)', zone: 'SCR', platforms: 6, city: 'Hyderabad', audioKey: 'hyderabad', languages: ['te', 'hi', 'en'], policy: 'Telugu ➔ Hindi ➔ English' },
  { id: 'KCG', code: 'KCG', name: 'Kacheguda', zone: 'SCR', platforms: 5, city: 'Hyderabad', audioKey: 'kacheguda', languages: ['te', 'hi', 'en'], policy: 'Telugu ➔ Hindi ➔ English' },
  { id: 'LPI', code: 'LPI', name: 'Lingampalli', zone: 'SCR', platforms: 6, city: 'Hyderabad', audioKey: 'lingampalli', languages: ['te', 'hi', 'en'], policy: 'Telugu ➔ Hindi ➔ English' },
  { id: 'BZA', code: 'BZA', name: 'Vijayawada Junction', zone: 'SCR', platforms: 10, city: 'Vijayawada', audioKey: 'vijayawada', languages: ['te', 'hi', 'en'], policy: 'Telugu ➔ Hindi ➔ English' },
  { id: 'GNT', code: 'GNT', name: 'Guntur Junction', zone: 'SCR', platforms: 7, city: 'Guntur', audioKey: 'guntur', languages: ['te', 'hi', 'en'], policy: 'Telugu ➔ Hindi ➔ English' },
  { id: 'VSKP', code: 'VSKP', name: 'Visakhapatnam Junction', zone: 'ECoR', platforms: 8, city: 'Visakhapatnam', audioKey: 'visakhapatnam', languages: ['te', 'hi', 'en'], policy: 'Telugu ➔ Hindi ➔ English' },
  { id: 'TPTY', code: 'TPTY', name: 'Tirupati Main', zone: 'SCR', platforms: 5, city: 'Tirupati', audioKey: 'tirupati', languages: ['te', 'hi', 'en'], policy: 'Telugu ➔ Hindi ➔ English' },
  { id: 'CTO', code: 'CTO', name: 'Chittoor', zone: 'SCR', platforms: 3, city: 'Chittoor', audioKey: 'chittoor', languages: ['te', 'ta', 'hi', 'en'], policy: 'Telugu ➔ Tamil ➔ Hindi ➔ English' },
  { id: 'RAL', code: 'RAL', name: 'Repalle', zone: 'SCR', platforms: 2, city: 'Repalle', audioKey: 'repalle', languages: ['te', 'hi', 'en'], policy: 'Telugu ➔ Hindi ➔ English' },
  { id: 'COA', code: 'COA', name: 'Kakinada Port', zone: 'SCR', platforms: 3, city: 'Kakinada', audioKey: 'kakinada_port', languages: ['te', 'hi', 'en'], policy: 'Telugu ➔ Hindi ➔ English' },
  { id: 'MAS', code: 'MAS', name: 'Chennai Central', zone: 'SR', platforms: 12, city: 'Chennai', audioKey: 'mgr_chennai_central', languages: ['ta', 'hi', 'en'], policy: 'Tamil ➔ Hindi ➔ English' },
  { id: 'TBM', code: 'TBM', name: 'Tambaram', zone: 'SR', platforms: 8, city: 'Chennai', audioKey: 'tambaram', languages: ['ta', 'hi', 'en'], policy: 'Tamil ➔ Hindi ➔ English' },
  { id: 'TVC', code: 'TVC', name: 'Thiruvananthapuram Central', zone: 'SR', platforms: 5, city: 'Thiruvananthapuram', audioKey: 'thiruvananthapuram_central', languages: ['ml', 'hi', 'en'], policy: 'Malayalam ➔ Hindi ➔ English' },
  { id: 'NDLS', code: 'NDLS', name: 'New Delhi', zone: 'NR', platforms: 16, city: 'New Delhi', audioKey: 'new_delhi', languages: ['hi', 'en'], policy: 'Hindi ➔ English' },
  { id: 'NZM', code: 'NZM', name: 'Hazrat Nizamuddin', zone: 'NR', platforms: 7, city: 'New Delhi', audioKey: 'hazrat_nizamuddin', languages: ['hi', 'en'], policy: 'Hindi ➔ English' },
  { id: 'BSB', code: 'BSB', name: 'Varanasi Junction', zone: 'NR', platforms: 9, city: 'Varanasi', audioKey: 'varanasi', languages: ['hi', 'en'], policy: 'Hindi ➔ English' },
  { id: 'BPL', code: 'BPL', name: 'Bhopal Junction', zone: 'WCR', platforms: 6, city: 'Bhopal', audioKey: 'bhopal', languages: ['hi', 'en'], policy: 'Hindi ➔ English' },
];

const ANNOUNCEMENT_CATEGORIES = [
  { id: 'movement', label: 'Train Movement Announcements', desc: 'Arrival, departure, delay, cancel, diversion & platform alerts' },
  { id: 'coach', label: 'Coach Guidance Announcements', desc: 'Rake composition, coach positions & extra coach guidance' },
  { id: 'security', label: 'Security & Passenger Safety Announcements', desc: 'RPF security alerts, baggage warning & track crossing safety' },
  { id: 'commercial', label: 'Commercial & Monetization Announcements', desc: 'Sponsor audio ads injection, brand jingles & station amenities' },
];

const TRANSLATION_MAP = {
  stations: {
    SC: { en: 'Secunderabad', te: 'సికింద్రాబాద్', hi: 'सिकंदराबाद', ta: 'செகந்திராபாத்', ml: 'സെക്കന്തരാബാദ്' },
    HYB: { en: 'Hyderabad', te: 'హైదరాబాద్', hi: 'हैदराबाद', ta: 'ஹைதராபாத்', ml: 'ഹൈദരാബാദ്' },
    KCG: { en: 'Kacheguda', te: 'కాచిగూడ', hi: 'काचीगुड़ा', ta: 'காச்சிகுடா', ml: 'കാച്ചെഗുഡ' },
    LPI: { en: 'Lingampalli', te: 'లింగంపల్లి', hi: 'लिंगमपल्ली', ta: 'லிங்கம்பள்ளி', ml: 'ലിംഗംപള്ളി' },
    BZA: { en: 'Vijayawada', te: 'విజయవాడ', hi: 'विजयवाड़ा', ta: 'விஜயவாடா', ml: 'വിജയവാഡ' },
    GNT: { en: 'Guntur', te: 'గుంటూరు', hi: 'गुंटूर', ta: 'குண்டூர்', ml: 'ഗുണ്ടൂർ' },
    VSKP: { en: 'Visakhapatnam', te: 'విశాఖపట్నం', hi: 'विशाखापट्टनम', ta: 'விசாகப்பட்டினம்', ml: 'വിശാഖപട്ടണം' },
    TPTY: { en: 'Tirupati', te: 'తిరుపతి', hi: 'तिरुपति', ta: 'திருப்பதி', ml: 'തിരുപ്പതി' },
    CTO: { en: 'Chittoor', te: 'చిత్తూరు', hi: 'चित्तूर', ta: 'சித்தூர்', ml: 'ചിറ്റൂർ' },
    RAL: { en: 'Repalle', te: 'రేపల్లె', hi: 'रेपल्ले', ta: 'ரேபல்லே', ml: 'രേപല്ലെ' },
    COA: { en: 'Kakinada Port', te: 'కాకినాడ పోర్ట్', hi: 'काकीनाडा पोर्ट', ta: 'காக்கிநாடா போர்ட்', ml: 'കാക്കിനട പോർട്ട്' },
    MAS: { en: 'Chennai Central', te: 'చెన్నై సెంట్రల్', hi: 'चेन्नई सेंट्रल', ta: 'சென்னை சென்ட்ரல்', ml: 'ചെന്നൈ സെൻട്രൽ' },
    TBM: { en: 'Tambaram', te: 'తాంబరం', hi: 'तांबरम', ta: 'தாம்பரம்', ml: 'താംബരം' },
    TVC: { en: 'Thiruvananthapuram', te: 'తిరువనంతపురం', hi: 'तिरुवनंतपुरम', ta: 'திருவனந்தபுரம்', ml: 'തിരുവനന്തപുരം' },
    NDLS: { en: 'New Delhi', te: 'న్యూఢిల్లీ', hi: 'नई दिल्ली', ta: 'புது தில்லி', ml: 'ന്യൂഡൽഹി' },
    NZM: { en: 'Hazrat Nizamuddin', te: 'హజ్రత్ నిజాముద్దీన్', hi: 'हज़रत निज़ामुद्दीन', ta: 'ஹசரத் நிசாமுதீன்', ml: 'ഹസ്രത്ത് നിസാമുദ്ദീൻ' },
    BSB: { en: 'Varanasi', te: 'వారణాసి', hi: 'वाराणसी', ta: 'வாரணாசி', ml: 'വാരാണസി' },
    BPL: { en: 'Bhopal', te: 'భోపాల్', hi: 'भोपाल', ta: 'போபால்', ml: 'ഭോപ്പാൽ' },
    ASR: { en: 'Amritsar', te: 'అమృత్‌సర్', hi: 'अमृतसर', ta: 'அமிர்தசரஸ்', ml: 'അമൃത്സർ' },
    HWH: { en: 'Howrah', te: 'హౌరా', hi: 'हावड़ा', ta: 'ஹவுரா', ml: 'ഹൗറ' },
    KOAA: { en: 'Kolkata', te: 'కోల్‌కతా', hi: 'कोलकाता', ta: 'கொல்கத்தா', ml: 'കൊൽക്കത്ത' },
    SBC: { en: 'KSR Bengaluru', te: 'బెంగళూరు', hi: 'बेंगलुरु', ta: 'பெங்களூரு', ml: 'ബെംഗളൂരു' },
    SMVB: { en: 'SMVT Bengaluru', te: 'బెంగళూరు', hi: 'बेंगलुरु', ta: 'பெங்களூரு', ml: 'ബെംഗളൂരു' },
    MMCT: { en: 'Mumbai Central', te: 'ముంబై సెంట్రల్', hi: 'मुंबई सेंट्रल', ta: 'மும்பை சென்ட்ரல்', ml: 'മുംബൈ സെൻട്രൽ' },
    MYS: { en: 'Mysuru', te: 'మైసూరు', hi: 'मैसूरु', ta: 'மைசூரு', ml: 'മൈസൂരു' },
  },
  trains: {
    telangana_express: { en: 'Telangana Express', te: 'తెలంగాణ ఎక్స్‌ప్రెస్', hi: 'तेलंगाना एक्सप्रेस', ta: 'தெலுங்கானா எக்ஸ்பிரஸ்', ml: 'തെലങ്കാന എക്സ്പ്രസ്സ്' },
    secunderabad_visakhapatnam_vande_bharat: { en: 'Vande Bharat Express', te: 'వందే భారత్ ఎక్స్‌ప్రెస్', hi: 'वंदे भारत एक्सप्रेस', ta: 'வந்தே பாரத் எக்ஸ்பிரஸ்', ml: 'വന്ദേ ഭാരത് എക്സ്പ്രസ്സ്' },
    charminar_express: { en: 'Charminar Express', te: 'చార్మినార్ ఎక్స్‌ప్రెస్', hi: 'चारमीनार एक्सप्रेस', ta: 'சார்மினார் எக்ஸ்பிரஸ்', ml: 'ചാർമിനാർ എക്സ്പ്രസ്സ്' },
    godavari_express: { en: 'Godavari Express', te: 'గోదావరి ఎక్స్‌ప్రెస్', hi: 'गोदावरी एक्सप्रेस', ta: 'கோதாவரி எக்ஸ்பிரஸ்', ml: 'ഗോദാവരി എക്സ്പ്രസ്സ്' },
    gautami_express: { en: 'Gautami Express', te: 'గౌతమి ఎక్స్‌ప్రెస్', hi: 'गौतमी एक्सप्रेस', ta: 'கௌதமி எக்ஸ்பிரஸ்', ml: 'ഗൗതമി എക്സ്പ്രസ്സ്' },
    guntur_secunderabad_intercity: { en: 'Intercity Express', te: 'ఇంటర్‌సిటీ ఎక్స్‌ప్రెస్', hi: 'इंटरसिटी एक्सप्रेस', ta: 'இன்டர்சிட்டி எக்ஸ்பிரஸ்', ml: 'ഇന്റർസിറ്റി എക്സ്പ്രസ്സ്' },
    secunderabad_repalle_express: { en: 'Secunderabad - Repalle Express', te: 'సికింద్రాబాద్ - రేపల్లె ఎక్స్‌ప్రెస్', hi: 'सिकंदराबाद - रेपल्ले एक्सप्रेस', ta: 'செகந்திராபாத் - ரேபல்லே எக்ஸ்பிரஸ்', ml: 'സെക്കന്തരാബാദ് - രേപല്ലെ എക്സ്പ്രസ്സ്' },
    venkatadri_express: { en: 'Venkatadri Express', te: 'వెంకటాద్రి ఎక్స్‌ప్రెస్', hi: 'वेंकटाद्रि एक्सप्रेस', ta: 'வெங்கடாத்ரி எக்ஸ்பிரஸ்', ml: 'വെങ്കടാദ്രി എക്സ്പ്രസ്സ്' },
    pinakini_express: { en: 'Pinakini Express', te: 'పినాకిని ఎక్స్‌ప్రెస్', hi: 'पिनाकिनी एक्सप्रेस', ta: 'பினாகினி எக்ஸ்பிரஸ்', ml: 'പിനാകിനി എക്സ്പ്രസ്സ്' },
    chennai_rajdhani_express: { en: 'Chennai Rajdhani Express', te: 'చెన్నై రాజధాని ఎక్స్‌ప్రెస్', hi: 'चेन्नई राजधानी एक्सप्रेस', ta: 'சென்னை ராஜதானி எக்ஸ்பிரஸ்', ml: 'ചെന്നൈ രാജധാനി എക്സ്പ്രസ്സ്' },
    tamil_nadu_express: { en: 'Tamil Nadu Express', te: 'తమిళనాడు ఎక్స్‌ప్రెస్', hi: 'तमिलनाडु एक्सप्रेस', ta: 'தமிழ்நாடு எக்ஸ்பிரஸ்', ml: 'തമിഴ്‌നാട് എക്സ്പ്രസ്സ്' },
    grand_trunk_express: { en: 'Grand Trunk Express', te: 'గ్రాండ్ ట్రంక్ ఎక్స్‌ప్రెస్', hi: 'ग्रैंड ट्रंक एक्सप्रेस', ta: 'கிராண்ட் ட்ரங்க் எக்ஸ்பிரஸ்', ml: 'ഗ്രാൻഡ് ട്രങ്ക് എക്സ്പ്രസ്സ്' },
    kerala_express: { en: 'Kerala Express', te: 'కేరళ ఎక్స్‌ప్రెస్', hi: 'केरल एक्सप्रेस', ta: 'கேரளா எக்ஸ்பிரஸ்', ml: 'കേരള എക്സ്പ്രസ്സ്' },
    swarna_jayanti_express: { en: 'Swarna Jayanti Express', te: 'స్వర్ణ జయంతి ఎక్స్‌ప్రెస్', hi: 'स्वर्ण जयंती एक्सप्रेस', ta: 'ஸ்வர்ண ஜெயந்தி எக்ஸ்பிரஸ்', ml: 'സ്വർണ്ണ ജയന്തി എക്സ്പ്രസ്സ്' },
    varanasi_new_delhi_vande_bharat: { en: 'Vande Bharat Express', te: 'వందే భారత్ ఎక్స్‌ప్రెస్', hi: 'वंदे भारत एक्सप्रेस', ta: 'வந்தே பாரத் எக்ஸ்பிரஸ்', ml: 'വന്ദേ ഭാരത് എക്സ്പ്രസ്സ്' },
    bhopal_shatabdi_express: { en: 'Bhopal Shatabdi Express', te: 'భోపాల్ శతాబ్ది ఎక్స్‌ప్రెస్', hi: 'भोपाल शताब्दी एक्सप्रेस', ta: 'போபால் சதாப்தி எக்ஸ்பிரஸ்', ml: 'ഭോപ്പാൽ ശതാബ്ദി എക്സ്പ്രസ്സ്' },
  },
};

const getStationTranslation = (str, lang) => {
  if (!str) return '';
  const tokens = str.replace(/[(),]/g, ' ').split(/\s+/).filter(Boolean);
  for (const token of tokens) {
    const code = token.toUpperCase();
    if (TRANSLATION_MAP.stations[code]) {
      return TRANSLATION_MAP.stations[code][lang] || TRANSLATION_MAP.stations[code].en || str;
    }
  }
  return str;
};

const formatVia = (list, lang) => {
  if (!list || list.length === 0) return '';
  if (lang === 'en') {
    if (list.length === 1) return `via ${list[0]}`;
    return `via ${list.slice(0, -1).join(', ')}, and ${list[list.length - 1]}`;
  }
  if (lang === 'te') {
    if (list.length === 1) return `${list[0]} మీదుగా`;
    return `${list.slice(0, -1).join(', ')} మరియు ${list[list.length - 1]} మీదుగా`;
  }
  if (lang === 'hi') {
    if (list.length === 1) return `${list[0]} के रास्ते`;
    return `${list.slice(0, -1).join(', ')} और ${list[list.length - 1]} के रास्ते`;
  }
  if (lang === 'ta') {
    if (list.length === 1) return `${list[0]} வழியாக`;
    return `${list.slice(0, -1).join(', ')} மற்றும் ${list[list.length - 1]} வழியாக`;
  }
  if (lang === 'ml') {
    if (list.length === 1) return `${list[0]} വഴി`;
    return `${list.slice(0, -1).join(', ')} കൂടാതെ ${list[list.length - 1]} വഴി`;
  }
  return list.join(', ');
};

// Format station names for Diverted Route ("A, B, and C" / "A మరియు B" / "A കൂടാതെ B")
const formatStationListOnly = (list, lang) => {
  if (!list || list.length === 0) return '';
  if (list.length === 1) return list[0];
  if (lang === 'en') {
    if (list.length === 2) return `${list[0]} and ${list[1]}`;
    return `${list.slice(0, -1).join(', ')}, and ${list[list.length - 1]}`;
  }
  if (lang === 'te') return `${list.slice(0, -1).join(', ')} మరియు ${list[list.length - 1]}`;
  if (lang === 'hi') return `${list.slice(0, -1).join(', ')} और ${list[list.length - 1]}`;
  if (lang === 'ta') return `${list.slice(0, -1).join(', ')} மற்றும் ${list[list.length - 1]}`;
  if (lang === 'ml') return `${list.slice(0, -1).join(', ')} കൂടാതെ ${list[list.length - 1]}`;
  return list.join(', ');
};

// All 25 stations verified with full multi-lingual MP3 assets on disk for Diverted Route Selection
const DIVERSION_STATION_OPTIONS = [
  { code: 'SC', name: 'Secunderabad', audioKey: 'secunderabad' },
  { code: 'HYB', name: 'Hyderabad', audioKey: 'hyderabad' },
  { code: 'KCG', name: 'Kacheguda', audioKey: 'kacheguda' },
  { code: 'LPI', name: 'Lingampalli', audioKey: 'lingampalli' },
  { code: 'BZA', name: 'Vijayawada', audioKey: 'vijayawada' },
  { code: 'GNT', name: 'Guntur', audioKey: 'guntur' },
  { code: 'VSKP', name: 'Visakhapatnam', audioKey: 'visakhapatnam' },
  { code: 'TPTY', name: 'Tirupati', audioKey: 'tirupati' },
  { code: 'CTO', name: 'Chittoor', audioKey: 'chittoor' },
  { code: 'RAL', name: 'Repalle', audioKey: 'repalle' },
  { code: 'COA', name: 'Kakinada Port', audioKey: 'kakinada_port' },
  { code: 'MAS', name: 'Chennai Central', audioKey: 'mgr_chennai_central' },
  { code: 'TBM', name: 'Tambaram', audioKey: 'tambaram' },
  { code: 'TVC', name: 'Thiruvananthapuram', audioKey: 'thiruvananthapuram_central' },
  { code: 'NDLS', name: 'New Delhi', audioKey: 'new_delhi' },
  { code: 'NZM', name: 'Hazrat Nizamuddin', audioKey: 'hazrat_nizamuddin' },
  { code: 'BSB', name: 'Varanasi', audioKey: 'varanasi' },
  { code: 'BPL', name: 'Bhopal', audioKey: 'bhopal' },
  { code: 'ASR', name: 'Amritsar', audioKey: 'amritsar' },
  { code: 'HWH', name: 'Howrah', audioKey: 'howrah' },
  { code: 'KOAA', name: 'Kolkata', audioKey: 'kolkata' },
  { code: 'SBC', name: 'KSR Bengaluru', audioKey: 'ksr_bengaluru' },
  { code: 'SMVB', name: 'SMVT Bengaluru', audioKey: 'smvt_bengaluru' },
  { code: 'MMCT', name: 'Mumbai Central', audioKey: 'mumbai_central' },
  { code: 'MYS', name: 'Mysuru', audioKey: 'mysuru' },
];

const TELUGU_ORDINAL_PLATFORMS = {
  1: 'ఒకటవ', 2: 'రెండవ', 3: 'మూడవ', 4: 'నాలుగవ', 5: 'ఐదవ',
  6: 'ఆరవ', 7: 'ఏడవ', 8: 'ఎనిమిదవ', 9: 'తొమ్మిదవ', 10: 'పదవ',
  11: 'పదకొండవ', 12: 'పన్నెండవ', 13: 'పదమూడవ', 14: 'పద్నాలుగవ', 15: 'పదిహేనవ',
  16: 'పదహారవ', 17: 'పదిహేడవ', 18: 'పద్దెనిమిదవ', 19: 'పందొమ్మిదవ', 20: 'ఇరవయ్యవ',
  21: 'ఇరవై ఒకటవ', 22: 'ఇరవై రెండవ', 23: 'ఇరవై మూడవ', 24: 'ఇరవై నాలుగవ',
};

const TAMIL_ORDINAL_PLATFORMS = {
  1: 'ஒன்றாவது', 2: 'இரண்டாவது', 3: 'மூன்றாவது', 4: 'நான்காவது', 5: 'ஐந்தாவது',
  6: 'ஆறாவது', 7: 'ஏழாவது', 8: 'எட்டாவது', 9: 'ஒன்பதாவது', 10: 'பத்தாவது',
  11: 'பதினொன்றாவது', 12: 'பன்னிரண்டாவது', 13: 'பதின்மூன்றாவது', 14: 'பதினான்காவது', 15: 'பதினைந்தாவது',
  16: 'பதினாறாவது', 17: 'பதினேழாவது', 18: 'பதினெட்டாவது', 19: 'பத்தொன்பதாவது', 20: 'இருபதாவது',
  21: 'இருபத்தி ஒன்றாவது', 22: 'இருபத்தி இரண்டாவது', 23: 'இருபத்தி மூன்றாவது', 24: 'இருபத்தி நான்காவது',
};

const MALAYALAM_ORDINAL_PLATFORMS = {
  1: 'ഒന്നാമത്തെ', 2: 'രണ്ടാമത്തെ', 3: 'മൂന്നാമത്തെ', 4: 'നാലാമത്തെ', 5: 'അഞ്ചാമത്തെ',
  6: 'ആറാമത്തെ', 7: 'ഏഴാമത്തെ', 8: 'എട്ടാമത്തെ', 9: 'ഒൻപതാമത്തെ', 10: 'പത്താമത്തെ',
  11: 'പതിനൊന്നാമത്തെ', 12: 'പന്ത്രണ്ടാമത്തെ', 13: 'പതിമൂന്നാമത്തെ', 14: 'പതിനാലാമത്തെ', 15: 'പതിനഞ്ചാമത്തെ',
  16: 'പതിനാറാമത്തെ', 17: 'പതിനേഴാമത്തെ', 18: 'പതിനെട്ടാമത്തെ', 19: 'പത്തൊൻപതാമത്തെ', 20: 'ഇരുപതാമത്തെ',
  21: 'ഇരുപത്തിയൊന്നാമത്തെ', 22: 'ഇരുപത്തിരണ്ടാമത്തെ', 23: 'ഇരുപത്തിമൂന്നാമത്തെ', 24: 'ഇരുപത്തിനാലാമത്തെ',
};

const TELUGU_NUMBER_UNITS = [
  '', 'ఒకటి', 'రెండు', 'మూడు', 'నాలుగు', 'ఐదు', 'ఆరు', 'ఏడు', 'ఎనిమిది', 'తొమ్మిది', 'పది',
  'పదకొండు', 'పన్నెండు', 'పదమూడు', 'పద్నాలుగు', 'పదిహేను', 'పదహారు', 'పదిహేడు', 'పద్దెనిమిది', 'పందొమ్మిది',
];
const TELUGU_TENS = { 2: 'ఇరవై', 3: 'ముప్పై', 4: 'నలభై', 5: 'యాభై' };
const numberToTeluguWords = (n) => {
  if (n <= 0) return 'సున్నా';
  if (n < 20) return TELUGU_NUMBER_UNITS[n] || String(n);
  const t = Math.floor(n / 10);
  const u = n % 10;
  const tenWord = TELUGU_TENS[t] || '';
  return u > 0 ? `${tenWord} ${TELUGU_NUMBER_UNITS[u]}` : tenWord;
};

const HINDI_NUMBERS_WORDS = [
  'शून्य', 'एक', 'दो', 'तीन', 'चार', 'पाँच', 'छह', 'सात', 'आठ', 'नौ', 'दस',
  'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस', 'बीस',
  'इक्कीस', 'बाईस', 'तेईस', 'चौबीस', 'पच्चीस', 'छब्बीस', 'सत्ताईस', 'अट्ठाईस', 'उनतीस', 'तीस',
  'इकतीस', 'बत्तीस', 'तैंतीस', 'चौंतीस', 'पैंतीस', 'छत्तीस', 'सैंतीस', 'अड़तीस', 'उनतालीस', 'चालीस',
  'इकतालीस', 'बयालीस', 'तैंतालीस', 'चवालीस', 'पैंतालीस', 'छियालीस', 'सैंतालीस', 'अड़तालीस', 'उनचास', 'पचास',
  'इक्यावन', 'बावन', 'तिरेपन', 'चौवन', 'पचपन', 'छप्पन', 'सत्तावन', 'अट्ठावन', 'उनसठ',
];
const numberToHindiWords = (n) => HINDI_NUMBERS_WORDS[n] || String(n);

const TAMIL_NUMBER_UNITS = [
  '', 'ஒன்று', 'இரண்டு', 'மூன்று', 'நான்கு', 'ஐந்து', 'ஆறு', 'ஏழு', 'எட்டு', 'ஒன்பது', 'பத்து',
  'பதினொன்று', 'பன்னிரண்டு', 'பதின்மூன்று', 'பதினான்கு', 'பதினைந்து', 'பதினாறு', 'பதினேழு', 'பதினெட்டு', 'பத்தொன்பது',
];
const TAMIL_TENS_EXACT = { 2: 'இருபது', 3: 'முப்பது', 4: 'நாற்பது', 5: 'ஐம்பது' };
const TAMIL_TENS_PREFIX = { 2: 'இருபத்தி', 3: 'முப்பத்தி', 4: 'நாற்பத்தி', 5: 'ஐம்பத்தி' };
const numberToTamilWords = (n) => {
  if (n <= 0) return 'பூஜ்ஜியம்';
  if (n < 20) return TAMIL_NUMBER_UNITS[n] || String(n);
  const t = Math.floor(n / 10);
  const u = n % 10;
  return u > 0 ? `${TAMIL_TENS_PREFIX[t]} ${TAMIL_NUMBER_UNITS[u]}` : TAMIL_TENS_EXACT[t];
};

const MALAYALAM_NUMBER_UNITS = [
  '', 'ഒന്ന്', 'രണ്ട്', 'മൂന്ന്', 'നാല്', 'അഞ്ച്', 'ആറ്', 'ഏഴ്', 'എട്ട്', 'ഒൻപത്', 'പത്ത്',
  'പതിനൊന്ന്', 'പന്ത്രണ്ട്', 'പതിമൂന്ന്', 'പതിനാല്', 'പതിനഞ്ച്', 'പതിനാറ്', 'പതിനേഴ്', 'പതിനെട്ട്', 'പത്തൊൻപത്',
];
const MALAYALAM_TENS_EXACT = { 2: 'ഇരുപത്', 3: 'മുപ്പത്', 4: 'നാൽപത്', 5: 'അൻപത്' };
const MALAYALAM_TENS_PREFIX = { 2: 'ഇരുപത്തി', 3: 'മുപ്പത്തി', 4: 'നാൽപത്തി', 5: 'അൻപത്തി' };
const numberToMalayalamWords = (n) => {
  if (n <= 0) return 'പൂജ്യം';
  if (n < 20) return MALAYALAM_NUMBER_UNITS[n] || String(n);
  const t = Math.floor(n / 10);
  const u = n % 10;
  return u > 0 ? `${MALAYALAM_TENS_PREFIX[t]}${MALAYALAM_NUMBER_UNITS[u]}` : MALAYALAM_TENS_EXACT[t];
};

const COACH_STANDALONE_TYPES = ['ENG', 'GS', 'GEN', 'PC', 'SLR', 'EOG', 'DTC', 'GRD'];
const COACH_NUMBERED_PREFIXES = ['S', 'B', 'A', 'H', 'D', 'C', 'E', 'DL', 'HA', 'AB', 'M'];
const ALL_COACH_PREFIXES = [...COACH_STANDALONE_TYPES, ...COACH_NUMBERED_PREFIXES];

const SECURITY_ALERTS = [
  {
    id: 'unattended_baggage',
    title: 'Unattended Baggage',
    subtitle: 'Bomb / Suspicious Object Alert',
    badge: 'RPF Core',
    scripts: {
      te: 'ప్రయాణికులకు ముఖ్య గమనిక. ప్లాట్‌ఫారమ్ పై గాని రైలు బోగీలలో గాని ఎవరికీ చెందని అనుమానాస్పద వస్తువులు కనిపిస్తే వాటిని తాకవద్దు. వెంటనే రైల్వే పోలీసులకు లేదా స్టేషన్ అధికారులకు తెలియజేయగలరు.',
      en: 'May I have your attention please. Passengers are requested not to touch any unclaimed or suspicious objects lying on the platform or inside the train. Please report them immediately to the Railway Police or station authorities.',
      hi: 'यात्रीगण कृपया ध्यान दें। प्लेटफार्म या रेलगाड़ी के डब्बे में रखी किसी भी लावारिस या संदिग्ध वस्तु को न छुएं। इसकी सूचना तुरंत रेलवे पुलिस या स्टेशन अधिकारियों को दें।',
      ta: 'பயணிகளின் கவனத்திற்கு. நடைமேடையிலோ அல்லது ரயில் பெட்டிகளிலோ கேட்பாரற்று கிடக்கும் சந்தேகத்திற்கிடமான பொருட்களை தொட வேண்டாம். உடனடியாக ரயில்வே காவல்துறைக்கோ அல்லது நிலைய அதிகாரிகளுக்கோ தகவல் தெரிவிக்கவும்.',
      ml: 'യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്. പ്ലാറ്റ്‌ഫോമിലോ ട്രെയിൻ കോച്ചുകളിലോ ഉടമസ്ഥരില്ലാതെ കിടക്കുന്ന സംശയാസ്പദമായ വസ്തുക്കൾ തൊടരുത്. ഉടൻ തന്നെ റെയിൽവേ പോലീസിനെയോ സ്റ്റേഷൻ അധികൃതരെയോ വിവരം അറിയിക്കുക.',
    },
  },
  {
    id: 'track_crossing_safety',
    title: 'Track Crossing Warning',
    subtitle: 'Use FOB / Subway Only',
    badge: 'Track Safety',
    scripts: {
      te: 'ప్రయాణికులకు విజ్ఞప్తి. రైలు పట్టాలు దాటడం చట్టరీత్యా నేరం మరియు ప్రాణహాని. ఒక ప్లాట్‌ఫారమ్ నుండి మరొక ప్లాట్‌ఫారమ్‌కు వెళ్ళడానికి ఫుట్ ఓవర్ బ్రిడ్జ్ లేదా సబ్‌వే మాత్రమే ఉపయోగించగలరు.',
      en: 'Your attention please. Crossing railway tracks is strictly prohibited and is a punishable offence. Passengers are requested to use the foot overbridge or subway to change platforms safely.',
      hi: 'कृपया ध्यान दें। रेल की पटरियों को पार करना दंडनीय अपराध और जानलेवा है। एक प्लेटफार्म से दूसरे प्लेटफार्म पर जाने के लिए कृपया ऊपरी पुल या सबवे का ही प्रयोग करें।',
      ta: 'தயவு செய்து கவனிக்கவும். ரயில் தண்டவாளங்களைக் கடப்பது தண்டனைக்குரிய குற்றமாகும். பாதுகாப்பாக நடைமேடை மாறுவதற்கு நடைமேம்பாலம் அல்லது சுரங்கப் பாதையை மட்டுமே பயன்படுத்துமாறு கேட்டுக் கொள்ளப்படுகிறீர்கள்.',
      ml: 'ദയവായി ശ്രദ്ധിക്കുക. റെയിൽവേ പാളങ്ങൾ മുറിച്ചു കടക്കുന്നത് ശിക്ഷാർഹമായ കുറ്റവും അപകടകരവുമാണ്. പ്ലാറ്റ്‌ഫോമുകൾ മാറുന്നതിനായി കാൽനട മേൽപ്പാലമോ സബ്‌വേയോ മാത്രം ഉപയോഗിക്കുക.',
    },
  },
  {
    id: 'pickpocketing_safety',
    title: 'Pickpocketing & Theft Alert',
    subtitle: 'Crowded Platform Caution',
    badge: 'Valuables',
    scripts: {
      te: 'ప్రయాణికులకు ముఖ్య గమనిక. రద్దీగా ఉన్న ప్లాట్‌ఫారమ్‌లపై మరియు రైలు ఎక్కేటప్పుడు మీ పర్సులు, మొబైల్ ఫోన్లు మరియు విలువైన వస్తువులను జాగ్రత్తగా చూసుకోండి. జేబు దొంగల పట్ల అప్రమత్తంగా ఉండగలరు.',
      en: 'May I have your attention please. Passengers are advised to take care of their luggage, mobile phones, and valuables on crowded platforms and while boarding trains. Please beware of pickpockets.',
      hi: 'यात्रीगण कृपया ध्यान दें। भीड़भाड़ वाले प्लेटफार्मों पर और गाड़ी में चढ़ते समय अपने बैग, मोबाइल फोन और कीमती सामान का विशेष ध्यान रखें। जेबकतरों से सावधान रहें।',
      ta: 'பயணிகளின் கவனத்திற்கு. கூட்ட நெரிசலான நடைமேடைகளிலும் ரயிலில் ஏறும் போதும் உங்கள் உடைமைகள், கைபேசிகள் மற்றும் விலையுயர்ந்த பொருட்களை கவனமாக பார்த்துக் கொள்ளவும். பிக்பாக்கெட் திருடர்களிடம் எச்சரிக்கையாக இருக்கவும்.',
      ml: 'യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്. തിരക്കേറിയ പ്ലാറ്റ്‌ഫോമുകളിലും ട്രെയിനിൽ കയറുമ്പോഴും നിങ്ങളുടെ ബാഗുകൾ, മൊബൈൽ ഫോണുകൾ, വിലപിടിപ്പുള്ള വസ്തുക്കൾ എന്നിവ പ്രത്യേകം ശ്രദ്ധിക്കുക. പോക്കറ്റടിക്കാരെ സൂക്ഷിക്കുക.',
    },
  },
  {
    id: 'beware_of_strangers',
    title: 'Beware of Strangers',
    subtitle: 'Anti-Drugging / Food Safety',
    badge: 'GRP Advisory',
    scripts: {
      te: 'ప్రయాణికులకు విజ్ఞప్తి. ప్రయాణ సమయంలో అపరిచిత వ్యక్తులు ఇచ్చే బిస్కెట్లు, టీ, పానీయాలు లేదా ఆహార పదార్థాలను స్వీకరించవద్దు. మత్తుమందు ఇచ్చి దోచుకునే ముఠాల పట్ల జాగ్రత్త వహించగలరు.',
      en: 'Your attention please. Do not accept eatables, tea, biscuits, or drinks offered by strangers during your journey. Beware of drugging gangs and report suspicious persons to the Railway Police immediately.',
      hi: 'कृपया ध्यान दें। यात्रा के दौरान किसी भी अनजान व्यक्ति द्वारा दिए गए बिस्कुट, चाय, पानी या खाने-पीने की वस्तुएं न खाएं। जहरखुरानी गिरोह से सतर्क रहें और तुरंत रेलवे पुलिस को सूचित करें।',
      ta: 'தயவுசெய்து கவனிக்கவும். பயணத்தின் போது அறிமுகமில்லாத நபர்கள் கொடுக்கும் பிஸ்கட், தேநீர், குளிர்பானங்கள் மற்றும் உணவுப் பொருட்களை வாங்க வேண்டாம். மயக்க மருந்து கொடுத்து திருடும் கும்பலிடம் எச்சரிக்கையாக இருக்கவும்.',
      ml: 'ദയവായി ശ്രദ്ധിക്കുക. യാത്രയ്ക്കിടെ അപരിചിതർ നൽകുന്ന ബിസ്ക്കറ്റ്, ചായ, പാനീയങ്ങൾ, ഭക്ഷണസാധനങ്ങൾ എന്നിവ സ്വീകരിക്കരുത്. മയക്കുമരുന്ന് നൽകി കവർച്ച നടത്തുന്ന സംഘങ്ങളെ സൂക്ഷിക്കുക.',
    },
  },
  {
    id: 'railmadad_139',
    title: 'Women & Child Helpline (139)',
    subtitle: 'RPF / RailMadad Security',
    badge: 'Helpline 139',
    scripts: {
      te: 'దయచేసి గమనించండి. రైలులో లేదా స్టేషన్ ఆవరణలో మహిళలు, పిల్లలు మరియు వృద్ధుల భద్రత కోసం రైల్వే పోలీసుల సహాయం కొరకు వెంటనే 139 కు డయల్ చేయండి. రైల్వే రక్షణ దళం ఎల్లప్పుడూ మీ సేవలో సిద్ధంగా ఉన్నది.',
      en: 'Attention passengers. For the safety and security of women, children, and senior citizens on trains or station premises, please dial helpline number 139 immediately for assistance. Railway Protection Force is always at your service.',
      hi: 'यात्रीगण कृपया ध्यान दें। स्टेशन परिसर या रेलगाड़ी में महिलाओं, बच्चों और वरिष्ठ नागरिकों की सुरक्षा एवं सहायता के लिए तुरंत हेल्पलाइन नंबर 139 पर डायल करें। रेलवे सुरक्षा बल सदैव आपकी सेवा में तत्पर है।',
      ta: 'பயணிகளுக்கு முக்கிய அறிவிப்பு. ரயிலிலோ அல்லது நிலைய வளாகத்திலோ பெண்கள், குழந்தைகள் மற்றும் மூத்த குடிமக்களின் பாதுகாப்பிற்காக உடனடியாக உதவி எண் 139 ஐ அழைக்கவும். ரயில்வே பாதுகாப்புப் படை எப்போதும் உங்கள் சேவையில் உள்ளது.',
      ml: 'യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്. ട്രെയിനിലോ സ്റ്റേഷൻ പരിസരത്തോ സ്ത്രീകൾ, കുട്ടികൾ, മുതിർന്ന പൗരന്മാർ എന്നിവരുടെ സുരക്ഷയ്ക്കും സഹായത്തിനുമായി ഉടൻ തന്നെ ഹെൽപ്പ്ലൈൻ നമ്പർ 139-ൽ വിളിക്കുക. റെയിൽവേ സംരക്ഷണ സേന എപ്പോഴും നിങ്ങളുടെ സേവനത്തിനുണ്ട്.',
    },
  },
  {
    id: 'cleanliness_garbage',
    title: 'Swachh Bharat Cleanliness',
    subtitle: 'Station & Coach Hygiene',
    badge: 'Swachh Rail',
    scripts: {
      te: 'దయచేసి గమనించండి. రైల్వే స్టేషన్ పరిసరాలను మరియు రైలు బోగీలను పరిశుభ్రంగా ఉంచడంలో సహకరించండి. చెత్తను ప్లాట్‌ఫారమ్ పై వేయకుండా చెత్తబుట్టలలో మాత్రమే వేయగలరు. ధన్యవాదములు.',
      en: 'Attention passengers. Please help us keep the railway station and trains clean. Do not litter on platforms or tracks and always use the dustbins provided. Thank you.',
      hi: 'यात्रीगण कृपया ध्यान दें। रेलवे स्टेशन और रेलगाड़ियों को स्वच्छ रखने में हमारी सहायता करें। कूड़ा कचरा प्लेटफार्म या पटरियों पर न फेंकें। सदैव कूड़ेदान का ही उपयोग करें। धन्यवाद।',
      ta: 'பயணிகளுக்கு அன்பான வேண்டுகோள். ரயில் நிலையத்தையும் ரயில்களையும் தூய்மையாக வைத்திருக்க உதவுங்கள். குப்பைகளை நடைமேடையிலோ தண்டவாளத்திலோ வீசாமல் குப்பைத் தொட்டியில் மட்டுமே போடவும். நன்றி.',
      ml: 'യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്. റെയിൽവേ സ്റ്റേഷനും ട്രെയിനുകളും ശുചിയായി സൂക്ഷിക്കാൻ സഹകരിക്കുക. മാലിന്യങ്ങൾ പ്ലാറ്റ്‌ഫോമിലോ പാളത്തിലോ വലിച്ചെറിയാതെ ചവറ്റുകുട്ടകളിൽ മാത്രം നിക്ഷേപിക്കുക. നന്ദി.',
    },
  },
];

const COACH_CLASS_RANK = {
  ENG: 0,
  DTC: 0,
  DL: 3,
  D: 4,
  C: 5,
  E: 6,
  S: 7,
  M: 8,
  PC: 9,
  B: 10,
  AB: 11,
  A: 12,
  HA: 13,
  H: 14,
  GS: 15,
  GEN: 15,
  SLR: 16,
  EOG: 16,
  GRD: 17,
};

function parseCoachTypeInfo(code) {
  const upper = String(code || '').trim().toUpperCase();
  const match = upper.match(/^([A-Z]+?)(\d+)$/);
  if (match) {
    const prefix = match[1];
    return {
      code: upper,
      group: prefix,
      num: parseInt(match[2], 10),
      rank: COACH_CLASS_RANK[prefix] ?? 15,
    };
  }
  const normalizedGroup = upper === 'GEN' ? 'GS' : upper;
  return {
    code: upper,
    group: normalizedGroup,
    num: null,
    rank: COACH_CLASS_RANK[upper] ?? 15,
  };
}

/**
 * Inserts a new coach next to coaches of its same class/type in real-time marshalling order.
 */
function insertCoachByType(rake, newCode) {
  const list = [...rake];
  const target = parseCoachTypeInfo(newCode);
  if (list.length === 0) return [target.code];

  // Collect matching indices of the same coach group
  const matching = list
    .map((c, idx) => ({ info: parseCoachTypeInfo(c), idx }))
    .filter((item) => item.info.group === target.group);

  if (matching.length > 0) {
    // For front/rear symmetric types (GS/SLR/EOG), stay with the first contiguous block of that type
    const firstBlock = [matching[0]];
    for (let k = 1; k < matching.length; k++) {
      if (matching[k].idx === matching[k - 1].idx + 1) {
        firstBlock.push(matching[k]);
      } else {
        break;
      }
    }

    if (target.num !== null) {
      const numbered = matching.filter((m) => m.info.num !== null);
      if (numbered.length > 0) {
        const isDescending = numbered.length >= 2 && numbered[0].info.num > numbered[numbered.length - 1].info.num;
        if (isDescending) {
          const largerOrEqual = numbered.find((m) => target.num >= m.info.num);
          const insertAt = largerOrEqual ? largerOrEqual.idx : numbered[numbered.length - 1].idx + 1;
          list.splice(insertAt, 0, target.code);
          return list;
        }
        const strictlySmaller = [...numbered].reverse().find((m) => m.info.num <= target.num);
        const insertAt = strictlySmaller ? strictlySmaller.idx + 1 : numbered[0].idx;
        list.splice(insertAt, 0, target.code);
        return list;
      }
    }

    const insertAt = firstBlock[firstBlock.length - 1].idx + 1;
    list.splice(insertAt, 0, target.code);
    return list;
  }

  // Brand-new coach class not yet in rake: place according to Indian Railways marshalling hierarchy
  const engIdx = list.findIndex((c) => c === 'ENG' || c === 'DTC');
  const isReversed = engIdx > Math.floor(list.length / 2);

  if (target.group === 'GS') {
    const firstNonLead = list.findIndex((c, idx) => idx > 0 && c !== 'SLR' && c !== 'EOG' && c !== 'ENG' && c !== 'DTC');
    const insertAt = firstNonLead !== -1 ? firstNonLead : list.length;
    list.splice(insertAt, 0, target.code);
    return list;
  }

  if (isReversed) {
    for (let i = 0; i < list.length; i++) {
      const info = parseCoachTypeInfo(list[i]);
      if (info.group === 'SLR' || info.group === 'EOG' || info.group === 'GRD') continue;
      if (info.rank <= target.rank) {
        list.splice(i, 0, target.code);
        return list;
      }
    }
    list.splice(Math.max(0, list.length - 1), 0, target.code);
    return list;
  }

  // Normal Engine-first marshalling order (leading ENG / SLR / EOG / GS sit at rank 1 before reserved classes)
  let seenReservedOrMid = false;
  let insertAt = list.length;
  for (let i = 0; i < list.length; i++) {
    const info = parseCoachTypeInfo(list[i]);
    if (info.group === 'ENG' || info.group === 'DTC') continue;
    if (!seenReservedOrMid && (info.group === 'SLR' || info.group === 'EOG' || info.group === 'GS')) {
      continue;
    }
    seenReservedOrMid = true;
    if (info.rank > target.rank) {
      insertAt = i;
      break;
    }
  }
  list.splice(insertAt, 0, target.code);
  return list;
}

const COACH_TEXT_LABELS = {
  ENG: { te: 'ఇంజిన్', hi: 'इंजन', en: 'Engine', ta: 'இன்ஜின்', ml: 'എഞ്ചിൻ' },
  GEN: { te: 'జనరల్', hi: 'जनरल', en: 'General', ta: 'பொதுப் பெட்டி', ml: 'ജനറൽ' },
  GS: { te: 'జనరల్', hi: 'जनरल', en: 'General', ta: 'பொதுப் பெட்டி', ml: 'ജനറൽ' },
  PC: { te: 'పాంట్రీ కార్', hi: 'पैंट्री कार', en: 'Pantry Car', ta: 'பேன்ட்ரி கார்', ml: 'പാൻട്രി കാർ' },
  GRD: { te: 'గార్డ్', hi: 'गार्ड', en: 'Guard', ta: 'கார்டு', ml: 'ഗാർഡ്' },
};

const formatCoachTextToken = (code, lang) => {
  const upper = String(code || '').trim().toUpperCase();
  if (!upper) return '';
  if (COACH_TEXT_LABELS[upper]) {
    return COACH_TEXT_LABELS[upper][lang] || COACH_TEXT_LABELS[upper].en;
  }
  const match = upper.match(/^([A-Z]+?)(\d+)$/);
  if (match) {
    return `${match[1]}-${match[2]}`;
  }
  return upper;
};

const OPENING_PHRASE = {
  te: { normal: 'ప్రయాణికులకు విజ్ఞప్తి.', urgent: 'అత్యవసర గమనిక.' },
  hi: { normal: 'यात्रीगण कृपया ध्यान दें।', urgent: 'आवश्यक सूचना।' },
  en: { normal: 'May I have your attention please.', urgent: 'Urgent attention please.' },
  ta: { normal: 'பயணிகளின் கவனத்திற்கு.', urgent: 'அவசர அறிவிப்பு.' },
  ml: { normal: 'യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്.', urgent: 'അടിയന്തര അറിയിപ്പ്.' },
};

const generateAnnouncementText = (lang, {
  train,
  coaches = null,
  platform,
  oldPlatform,
  phase,
  category = 'movement',
  coachGuidanceMode = 'full_rake',
  spotCoach = 'GS',
  coachPlacement = 'front',
  securityAlertId = 'unattended_baggage',
  viaStations,
  skippedStations = [],
  scheduledHours = '06',
  scheduledMins = '45',
  delayHours = 0,
  delayMinutes = 0,
  isUrgent = false,
}) => {
  if (category === 'security') {
    const alertObj = SECURITY_ALERTS.find((a) => a.id === securityAlertId) || SECURITY_ALERTS[0];
    return (alertObj?.scripts && alertObj.scripts[lang]) || alertObj?.scripts?.en || '';
  }
  if (!train) return '';
  const buildText = () => {
  const trainNo = train.no;
  const trainName = (TRANSLATION_MAP.trains[train.trainKey] && TRANSLATION_MAP.trains[train.trainKey][lang]) || train.name;
  const from = getStationTranslation(train.from, lang);
  const to = getStationTranslation(train.to, lang);
  const viaList = (viaStations || []).map((v) => getStationTranslation(v, lang)).filter(Boolean);
  const viaPart = formatVia(viaList, lang);
  const divertedNamesPart = formatStationListOnly(viaList, lang);
  const skippedList = (skippedStations || []).map((v) => getStationTranslation(v, lang)).filter(Boolean);
  const skippedNamesPart = formatStationListOnly(skippedList, lang);
  const pfNum = (platform || 'PF 1').replace(/\D/g, '') || '1';
  const pfInt = Math.min(24, Math.max(1, parseInt(pfNum, 10) || 1));
  const oldPfNum = (oldPlatform || train.platform || 'PF 1').replace(/\D/g, '') || '1';
  const oldPfInt = Math.min(24, Math.max(1, parseInt(oldPfNum, 10) || 1));
  const tePlatWord = TELUGU_ORDINAL_PLATFORMS[pfInt] || pfNum;
  const teOldPlatWord = TELUGU_ORDINAL_PLATFORMS[oldPfInt] || oldPfNum;
  const taPlatWord = TAMIL_ORDINAL_PLATFORMS[pfInt] || pfNum;
  const taOldPlatWord = TAMIL_ORDINAL_PLATFORMS[oldPfInt] || oldPfNum;
  const mlPlatWord = MALAYALAM_ORDINAL_PLATFORMS[pfInt] || pfNum;
  const mlOldPlatWord = MALAYALAM_ORDINAL_PLATFORMS[oldPfInt] || oldPfNum;
  const depH = String(scheduledHours || '06').padStart(2, '0');
  const depM = String(scheduledMins || '45').padStart(2, '0');
  const mVal = parseInt(scheduledMins, 10) || 0;
  const dH = Math.max(0, parseInt(delayHours, 10) || 0);
  const dM = Math.max(0, parseInt(delayMinutes, 10) || 0);

  if (category === 'coach') {
    const coachTokens = (coaches && coaches.length > 0)
      ? coaches
      : (train.coaches && train.coaches.length > 0)
      ? train.coaches
      : ['ENG', 'GS', 'S1', 'S2', 'B1', 'A1', 'GRD'];
    const coachListStr = coachTokens.map((c) => formatCoachTextToken(c, lang)).join(', ');
    const spotLabel = formatCoachTextToken(spotCoach, lang);
    const isRear = coachPlacement === 'rear';

    if (coachGuidanceMode === 'front_rear') {
      if (lang === 'te') {
        return `ప్రయాణికులకు విజ్ఞప్తి. రైలు నంబరు ${trainNo}, ${trainName}, ${tePlatWord} నంబరు ప్లాట్‌ఫారమ్, ${spotLabel} ${isRear ? 'వెనుక భాగంలో ఉన్నది' : 'ముందు భాగంలో ఉన్నది'}. ధన్యవాదములు.`;
      }
      if (lang === 'hi') {
        return `यात्रीगण कृपया ध्यान दें। गाड़ी संख्या ${trainNo}, ${trainName}, प्लेटफार्म संख्या ${pfNum}, ${spotLabel} ${isRear ? 'पीछे की ओर है' : 'आगे की ओर है'}। धन्यवाद।`;
      }
      if (lang === 'en') {
        return `May I have your attention please. Train number ${trainNo}, ${trainName}, platform number ${pfNum}. ${spotLabel} ${isRear ? 'is at the rear' : 'is at the front'}. Thank you.`;
      }
      if (lang === 'ta') {
        return `பயணிகளின் கவனத்திற்கு. வண்டி எண் ${trainNo}, ${trainName}, நடைமேடை எண் ${taPlatWord}, ${spotLabel} ${isRear ? 'பின்பகுதியில் உள்ளது' : 'முன்பகுதியில் உள்ளது'}. நன்றி.`;
      }
      if (lang === 'ml') {
        return `യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്. ട്രെയിൻ നമ്പർ ${trainNo}, ${trainName}, ${mlPlatWord} പ്ലാറ്റ്‌ഫോമിലേക്ക് വരുന്നതാണ്, ${spotLabel} ${isRear ? 'പിൻഭാഗത്താണ്' : 'മുൻഭാഗത്താണ്'}. നന്ദി.`;
      }
    }

    if (lang === 'te') {
      return `ప్రయాణికులకు విజ్ఞప్తి. రైలు నంబరు ${trainNo}, ${trainName}, ${tePlatWord} నంబరు ప్లాట్‌ఫారమ్, ఇంజిన్ నుండి గార్డ్ వరకు బోగీల క్రమం ఈ విధంగా ఉన్నది: ${coachListStr}. ధన్యవాదములు.`;
    }
    if (lang === 'hi') {
      return `यात्रीगण कृपया ध्यान दें। गाड़ी संख्या ${trainNo}, ${trainName}, प्लेटफार्म संख्या ${pfNum}, इंजन से गार्ड तक कोचों की स्थिति इस प्रकार है: ${coachListStr}। धन्यवाद।`;
    }
    if (lang === 'en') {
      return `May I have your attention please. Train number ${trainNo}, ${trainName}, platform number ${pfNum}. The coach position from engine to guard is as follows: ${coachListStr}. Thank you.`;
    }
    if (lang === 'ta') {
      return `பயணிகளின் கவனத்திற்கு. வண்டி எண் ${trainNo}, ${trainName}, நடைமேடை எண் ${taPlatWord}, இன்ஜின் முதல் கார்டு வரை பெட்டிகளின் வரிசை பின்வருமாறு: ${coachListStr}. நன்றி.`;
    }
    if (lang === 'ml') {
      return `യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്. ട്രെയിൻ നമ്പർ ${trainNo}, ${trainName}, ${mlPlatWord} പ്ലാറ്റ്‌ഫോമിലേക്ക് വരുന്നതാണ്, എഞ്ചിൻ മുതൽ ഗാർഡ് വരെയുള്ള കോച്ചുകളുടെ ക്രമം താഴെ പറയുന്നതാണ്: ${coachListStr}. നന്ദി.`;
    }
  }

  if (lang === 'te') {
    switch (phase) {
      case 'approaching':
        return `ప్రయాణికులకు విజ్ఞప్తి. రైలు నంబరు ${trainNo}, ${trainName}, ${from} నుండి ${to} వరకు వెళ్ళునది, మరికొద్ది నిమిషములలో ${pfNum} వ నంబరు ప్లాట్‌ఫారమ్ పైకి రానున్నది. ధన్యవాదములు.`;
      case 'arrival':
        return `ప్రయాణికులకు విజ్ఞప్తి. రైలు నంబరు ${trainNo}, ${trainName}, ${from} నుండి ${viaPart ? viaPart + ' ' : ''}${to} వరకు వెళ్ళునది, ${pfNum} వ నంబరు ప్లాట్‌ఫారమ్ పైకి చేరుకున్నది. ధన్యవాదములు.`;
      case 'halting': {
        const teTime = mVal > 0 ? `${depH} గంటల ${depM} నిమిషములకు` : `${depH} గంటలకు`;
        return `ప్రయాణికులకు విజ్ఞప్తి. రైలు నంబరు ${trainNo}, ${trainName}, ${from} నుండి ${viaPart ? viaPart + ' ' : ''}${to} వరకు వెళ్ళునది, ${teTime} బయలుదేరవలసినది, ${pfNum} వ నంబరు ప్లాట్‌ఫారమ్ పైకి చేరుకున్నది. ధన్యవాదములు.`;
      }
      case 'departure':
        return `ప్రయాణికులకు విజ్ఞప్తి. రైలు నంబరు ${trainNo}, ${trainName}, ${from} నుండి ${to} వరకు వెళ్ళునది, ${pfNum} వ నంబరు ప్లాట్‌ఫారమ్ నుండి బయలుదేరుటకు సిద్ధంగా ఉన్నది. ధన్యవాదములు.`;
      case 'terminated':
        return `ప్రయాణికులకు విజ్ఞప్తి. రైలు నంబరు ${trainNo}, ${trainName}, ${pfNum} వ నంబరు ప్లాట్‌ఫారమ్ పైకి చేరుకున్నది. ఇక్కడితో తన ప్రయాణాన్ని ముగిస్తుంది. ధన్యవాదములు.`;
      case 'delayed': {
        if (dH === 0 && dM === 0) {
          return `ప్రయాణికులకు విజ్ఞప్తి. రైలు నంబరు ${trainNo}, ${trainName}, తన నిర్ణీత సమయానికి నడుస్తున్నది. ధన్యవాదములు.`;
        }
        const teHourPart = dH > 0 ? `${dH === 1 ? 'ఒక' : numberToTeluguWords(dH)} ${dH === 1 ? 'గంట' : (dM > 0 ? 'గంటల' : 'గంటలు')}` : '';
        const teMinPart = dM > 0 ? `${numberToTeluguWords(dM)} ${dM === 1 ? 'నిమిషము' : 'నిమిషాలు'}` : '';
        const teDelayPhrase = [teHourPart, teMinPart].filter(Boolean).join(' ');
        return `ప్రయాణికులకు విజ్ఞప్తి. రైలు నంబరు ${trainNo}, ${trainName}, ${teDelayPhrase} ఆలస్యంగా నడుస్తున్నది. ప్రయాణికులకు కలిగిన అసౌకర్యానికి చింతిస్తున్నాము. ధన్యవాదములు.`;
      }
      case 'platform_change':
        return `ప్రయాణికులకు విజ్ఞప్తి. రైలు నంబరు ${trainNo}, ${trainName}, ${teOldPlatWord} నంబరు ప్లాట్‌ఫారమ్ పైకి రావలసినది, ఇకపై ${tePlatWord} నంబరు ప్లాట్‌ఫారమ్ పైకి వచ్చును. ప్రయాణికులు ఈ మార్పును గమనించగలరు. ప్రయాణికులకు కలిగిన అసౌకర్యానికి చింతిస్తున్నాము.`;
      case 'diverted':
        return divertedNamesPart
          ? `ప్రయాణికులకు విజ్ఞప్తి. రైలు నంబరు ${trainNo}, ${trainName}, ${divertedNamesPart} మీదుగా దారి మళ్లించబడినది${skippedNamesPart ? `, మరియు ${skippedNamesPart} మీదుగా వెళ్ళదు` : ''}. ప్రయాణికులకు కలిగిన అసౌకర్యానికి చింతిస్తున్నాము. ధన్యవాదములు.`
          : `ప్రయాణికులకు విజ్ఞప్తి. రైలు నంబరు ${trainNo}, ${trainName}, దారి మళ్లించబడినది${skippedNamesPart ? `, మరియు ${skippedNamesPart} మీదుగా వెళ్ళదు` : ''}. ప్రయాణికులకు కలిగిన అసౌకర్యానికి చింతిస్తున్నాము. ధన్యవాదములు.`;
      case 'cancelled':
        return `ప్రయాణికులకు విజ్ఞప్తి. రైలు నంబరు ${trainNo}, ${trainName}, ${from} నుండి ${to} వరకు వెళ్ళునది, రద్దు చేయబడినది. ప్రయాణికులకు కలిగిన అసౌకర్యానికి చింతిస్తున్నాము. ధన్యవాదములు.`;
      default:
        return `ప్రయాణికులకు విజ్ఞప్తి. రైలు నంబరు ${trainNo}, ${trainName}, ${from} నుండి ${viaPart ? viaPart + ' ' : ''}${to} వరకు వెళ్ళునది, మరికొద్ది నిమిషములలో ${pfNum} వ నంబరు ప్లాట్‌ఫారమ్ పైకి రానున్నది. ధన్యవాదములు.`;
    }
  }

  if (lang === 'hi') {
    switch (phase) {
      case 'approaching':
        return `यात्रीगण कृपया ध्यान दें। गाड़ी संख्या ${trainNo}, ${trainName}, ${from} से चलकर, ${to} को जाने वाली, थोड़ी ही देर में प्लेटफार्म संख्या ${pfNum} पर आ रही है। धन्यवाद।`;
      case 'arrival':
        return `यात्रीगण कृपया ध्यान दें। गाड़ी संख्या ${trainNo}, ${trainName}, ${from} से चलकर, ${viaPart ? viaPart + ', ' : ''}${to} को जाने वाली, प्लेटफार्म संख्या ${pfNum} पर आ चुकी है। धन्यवाद।`;
      case 'halting': {
        const hiTime = mVal > 0 ? `${depH} बजकर ${depM} मिनट पर` : `${depH} बजे`;
        return `यात्रीगण कृपया ध्यान दें। गाड़ी संख्या ${trainNo}, ${trainName}, ${from} से चलकर, ${viaPart ? viaPart + ', ' : ''}${to} को जाने वाली, ${hiTime} प्रस्थान करेगी, प्लेटफार्म संख्या ${pfNum} पर आ चुकी है। धन्यवाद।`;
      }
      case 'departure':
        return `यात्रीगण कृपया ध्यान दें। गाड़ी संख्या ${trainNo}, ${trainName}, ${from} से चलकर, ${to} को जाने वाली, प्लेटफार्म संख्या ${pfNum} से प्रस्थान करने के लिए तैयार है। धन्यवाद।`;
      case 'terminated':
        return `यात्रीगण कृपया ध्यान दें। गाड़ी संख्या ${trainNo}, ${trainName}, प्लेटफार्म संख्या ${pfNum} पर आ चुकी है। यहीं समाप्त होगी। धन्यवाद।`;
      case 'delayed': {
        if (dH === 0 && dM === 0) {
          return `यात्रीगण कृपया ध्यान दें। गाड़ी संख्या ${trainNo}, ${trainName}, अपने निर्धारित समय पर चल रही है। धन्यवाद।`;
        }
        const hiHourPart = dH > 0 ? `${numberToHindiWords(dH)} ${dH === 1 ? 'घंटा' : 'घंटे'}` : '';
        const hiMinPart = dM > 0 ? `${numberToHindiWords(dM)} मिनट` : '';
        const hiDelayPhrase = [hiHourPart, hiMinPart].filter(Boolean).join(' ');
        return `यात्रीगण कृपया ध्यान दें। गाड़ी संख्या ${trainNo}, ${trainName}, अपने निर्धारित समय से ${hiDelayPhrase} की देरी से चल रही है। हुई असुविधा के लिए हमें खेद है। धन्यवाद।`;
      }
      case 'platform_change':
        return `यात्रीगण कृपया ध्यान दें। गाड़ी संख्या ${trainNo}, ${trainName}, जो प्लेटफार्म संख्या ${oldPfNum} पर आने वाली थी, अब प्लेटफार्म संख्या ${pfNum} पर आएगी। यात्री कृपया इस परिवर्तन पर ध्यान दें। हुई असुविधा के लिए हमें खेद है।`;
      case 'diverted':
        return divertedNamesPart
          ? `यात्रीगण कृपया ध्यान दें। गाड़ी संख्या ${trainNo}, ${trainName}, ${divertedNamesPart} के रास्ते परिवर्तित की गई है${skippedNamesPart ? `, और ${skippedNamesPart} होकर नहीं जाएगी` : ''}। हुई असुविधा के लिए हमें खेद है। धन्यवाद।`
          : `यात्रीगण कृपया ध्यान दें। गाड़ी संख्या ${trainNo}, ${trainName}, परिवर्तित की गई है${skippedNamesPart ? `, और ${skippedNamesPart} होकर नहीं जाएगी` : ''}। हुई असुविधा के लिए हमें खेद है। धन्यवाद।`;
      case 'cancelled':
        return `यात्रीगण कृपया ध्यान दें। गाड़ी संख्या ${trainNo}, ${trainName}, ${from} से चलकर ${to} को जाने वाली, रद्द कर दी गई है। हुई असुविधा के लिए हमें खेद है। धन्यवाद।`;
      default:
        return `यात्रीगण कृपया ध्यान दें। गाड़ी संख्या ${trainNo}, ${trainName}, ${from} से चलकर, ${viaPart ? viaPart + ', ' : ''}${to} को जाने वाली, थोड़ी ही देर में प्लेटफार्म संख्या ${pfNum} पर आ रही है। धन्यवाद।`;
    }
  }

  if (lang === 'en') {
    switch (phase) {
      case 'approaching':
        return `May I have your attention please. Train number ${trainNo}, ${trainName}, from ${from} to ${to}, is arriving shortly on platform number ${pfNum}. Thank you.`;
      case 'arrival':
        return `May I have your attention please. Train number ${trainNo}, ${trainName}, from ${from} to ${to}, ${viaPart ? viaPart + ', ' : ''}has arrived on platform number ${pfNum}. Thank you.`;
      case 'halting': {
        const enTime = mVal > 0 ? `${depH} ${depM}` : `${depH} hours`;
        return `May I have your attention please. Train number ${trainNo}, ${trainName}, from ${from} to ${to}, ${viaPart ? viaPart + ', ' : ''}scheduled to depart at ${enTime}, has arrived on platform number ${pfNum}. Thank you.`;
      }
      case 'departure':
        return `May I have your attention please. Train number ${trainNo}, ${trainName}, from ${from} to ${to}, is ready to leave platform number ${pfNum}. Thank you.`;
      case 'terminated':
        return `May I have your attention please. Train number ${trainNo}, ${trainName}, from ${from}, terminates here, has arrived on platform number ${pfNum}. Thank you.`;
      case 'delayed': {
        if (dH === 0 && dM === 0) {
          return `May I have your attention please. Train number ${trainNo}, ${trainName}, is running on right time. Thank you.`;
        }
        const enParts = [];
        if (dH > 0) enParts.push(`${dH} ${dH === 1 ? 'hour' : 'hours'}`);
        if (dM > 0) enParts.push(`${dM} ${dM === 1 ? 'minute' : 'minutes'}`);
        return `May I have your attention please. Train number ${trainNo}, ${trainName}, is running late by ${enParts.join(' and ')}. Inconvenience caused is deeply regretted. Thank you.`;
      }
      case 'platform_change':
        return `May I have your attention please. Train number ${trainNo}, ${trainName}, scheduled to arrive on platform number ${oldPfNum}, will now arrive on platform number ${pfNum}. Passengers are requested to note the change. Inconvenience caused is deeply regretted.`;
      case 'diverted':
        return divertedNamesPart
          ? `May I have your attention please. Train number ${trainNo}, ${trainName}, has been diverted via ${divertedNamesPart}${skippedNamesPart ? `, and will not touch ${skippedNamesPart}` : ''}. Inconvenience caused is deeply regretted. Thank you.`
          : `May I have your attention please. Train number ${trainNo}, ${trainName}, has been diverted${skippedNamesPart ? `, and will not touch ${skippedNamesPart}` : ''}. Inconvenience caused is deeply regretted. Thank you.`;
      case 'cancelled':
        return `May I have your attention please. Train number ${trainNo}, ${trainName}, from ${from} to ${to}, has been cancelled. Inconvenience caused is deeply regretted. Thank you.`;
      default:
        return `May I have your attention please. Train number ${trainNo}, ${trainName}, from ${from} to ${to}, ${viaPart ? viaPart + ', ' : ''}is arriving shortly on platform number ${pfNum}. Thank you.`;
    }
  }

  if (lang === 'ta') {
    switch (phase) {
      case 'approaching':
        return `பயணிகளின் கவனத்திற்கு. வண்டி எண் ${trainNo}, ${trainName}, ${from} லிருந்து ${to} வரை செல்லும், சற்று நேரத்தில் நடைமேடை எண் ${pfNum} க்கு வந்து சேரும். நன்றி.`;
      case 'arrival':
        return `பயணிகளின் கவனத்திற்கு. வண்டி எண் ${trainNo}, ${trainName}, ${from} லிருந்து ${viaPart ? viaPart + ', ' : ''}${to} வரை செல்லும், நடைமேடை எண் ${pfNum} இல் வந்து சேர்ந்துள்ளது. நன்றி.`;
      case 'halting': {
        const taTime = mVal > 0 ? `${depH} மணி ${depM} நிமிடத்திற்கு` : `${depH} மணிக்கு`;
        return `பயணிகளின் கவனத்திற்கு. வண்டி எண் ${trainNo}, ${trainName}, ${from} லிருந்து ${viaPart ? viaPart + ', ' : ''}${to} வரை செல்லும், ${taTime} புறப்படும், நடைமேடை எண் ${pfNum} இல் வந்து சேர்ந்துள்ளது. நன்றி.`;
      }
      case 'departure':
        return `பயணிகளின் கவனத்திற்கு. வண்டி எண் ${trainNo}, ${trainName}, ${from} லிருந்து ${to} வரை செல்லும், நடைமேடை எண் ${pfNum} லிருந்து புறப்பட தயாராக உள்ளது. நன்றி.`;
      case 'terminated':
        return `பயணிகளின் கவனத்திற்கு. வண்டி எண் ${trainNo}, ${trainName}, நடைமேடை எண் ${taPlatWord} இல் வந்து சேர்ந்துள்ளது. இத்துடன் தனது பயணத்தை முடித்துக்கொள்கிறது. நன்றி.`;
      case 'delayed': {
        if (dH === 0 && dM === 0) {
          return `பயணிகளின் கவனத்திற்கு. வண்டி எண் ${trainNo}, ${trainName}, தனது குறிப்பிட்ட நேரத்திற்கு ஓடிக்கொண்டிருக்கிறது. நன்றி.`;
        }
        const taHourPart = dH > 0 ? `${dH === 1 ? 'ஒரு' : numberToTamilWords(dH)} மணி` : '';
        const taMinPart = dM > 0 ? `${numberToTamilWords(dM)} ${dM === 1 ? 'நிமிடம்' : 'நிமிடங்கள்'}` : '';
        const taDelayPhrase = [taHourPart, taMinPart].filter(Boolean).join(' ');
        return `பயணிகளின் கவனத்திற்கு. வண்டி எண் ${trainNo}, ${trainName}, தனது குறிப்பிட்ட நேரத்திலிருந்து ${taDelayPhrase} தாமதமாக ஓடிக்கொண்டிருக்கிறது. ஏற்பட்ட சிரமத்திற்கு வருந்துகிறோம். நன்றி.`;
      }
      case 'platform_change':
        return `பயணிகளின் கவனத்திற்கு. வண்டி எண் ${trainNo}, ${trainName}, நடைமேடை எண் ${taOldPlatWord} இல் வரவேண்டிய, இனி நடைமேடை எண் ${taPlatWord} இல் வந்து சேரும். பயணிகள் இந்த மாற்றத்தை கவனத்தில் கொள்ளவும். ஏற்பட்ட சிரமத்திற்கு வருந்துகிறோம்.`;
      case 'diverted':
        return divertedNamesPart
          ? `பயணிகளின் கவனத்திற்கு. வண்டி எண் ${trainNo}, ${trainName}, ${divertedNamesPart} வழியாக மாற்றிவிடப்பட்டுள்ளது${skippedNamesPart ? `, மற்றும் ${skippedNamesPart} வழியாகச் செல்லாது` : ''}. ஏற்பட்ட சிரமத்திற்கு வருந்துகிறோம். நன்றி.`
          : `பயணிகளின் கவனத்திற்கு. வண்டி எண் ${trainNo}, ${trainName}, மாற்றிவிடப்பட்டுள்ளது${skippedNamesPart ? `, மற்றும் ${skippedNamesPart} வழியாகச் செல்லாது` : ''}. ஏற்பட்ட சிரமத்திற்கு வருந்துகிறோம். நன்றி.`;
      case 'cancelled':
        return `பயணிகளின் கவனத்திற்கு. வண்டி எண் ${trainNo}, ${trainName}, ${from} இலிருந்து ${to} செல்லும், ரத்து செய்யப்பட்டுள்ளது. ஏற்பட்ட சிரமத்திற்கு வருந்துகிறோம். நன்றி.`;
      default:
        return `பயணிகளின் கவனத்திற்கு. வண்டி எண் ${trainNo}, ${trainName}, ${from} லிருந்து ${viaPart ? viaPart + ', ' : ''}${to} வரை செல்லும், சற்று நேரத்தில் நடைமேடை எண் ${pfNum} க்கு வந்து சேரும். நன்றி.`;
    }
  }

  if (lang === 'ml') {
    switch (phase) {
      case 'approaching':
        return `യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്. വണ്ടി നമ്പർ ${trainNo}, ${trainName}, ${from} മുതൽ ${to} വരെ പോകുന്ന, അല്പ സമയത്തിനകം പ്ലാറ്റ്‌ഫോം നമ്പർ ${pfNum} ലേക്ക് എത്തിച്ചേരുന്നതാണ്. നന്ദി.`;
      case 'arrival':
        return `യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്. വണ്ടി നമ്പർ ${trainNo}, ${trainName}, ${from} മുതൽ ${viaPart ? viaPart + ', ' : ''}${to} വരെ പോകുന്ന, പ്ലാറ്റ്‌ഫോം നമ്പർ ${pfNum} ൽ എത്തിച്ചേർന്നിരിക്കുന്നു. നന്ദി.`;
      case 'halting': {
        const mlTime = mVal > 0 ? `${depH} മണി ${depM} മിനിറ്റിന്` : `${depH} മണിക്ക്`;
        return `യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്. വണ്ടി നമ്പർ ${trainNo}, ${trainName}, ${from} മുതൽ ${viaPart ? viaPart + ', ' : ''}${to} വരെ പോകുന്ന, ${mlTime} പുറപ്പെടുന്ന, പ്ലാറ്റ്‌ഫോം നമ്പർ ${pfNum} ൽ എത്തിച്ചേർന്നിരിക്കുന്നു. നന്ദി.`;
      }
      case 'departure':
        return `യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്. വണ്ടി നമ്പർ ${trainNo}, ${trainName}, ${from} മുതൽ ${to} വരെ പോകുന്ന, പ്ലാറ്റ്‌ഫോം നമ്പർ ${pfNum} ൽ നിന്നും പുറപ്പെടാൻ തയ്യാറായി നിൽക്കുന്നു. നന്ദി.`;
      case 'terminated':
        return `യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്. ട്രെയിൻ നമ്പർ ${trainNo}, ${trainName}, ${mlPlatWord} പ്ലാറ്റ്ഫോമിൽ എത്തിച്ചേർന്നിരിക്കുന്നു. ഇവിടെ യാത്ര അവസാനിപ്പിക്കുന്നതാണ്. നന്ദി.`;
      case 'delayed': {
        if (dH === 0 && dM === 0) {
          return `യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്. ട്രെയിൻ നമ്പർ ${trainNo}, ${trainName}, കൃത്യസമയത്ത് ഓടിക്കൊണ്ടിരിക്കുന്നു. നന്ദി.`;
        }
        const mlHourPart = dH > 0 ? `${dH === 1 ? 'ഒരു' : numberToMalayalamWords(dH)} മണിക്കൂർ` : '';
        const mlMinPart = dM > 0 ? `${numberToMalayalamWords(dM)} മിനിറ്റ്` : '';
        const mlDelayPhrase = [mlHourPart, mlMinPart].filter(Boolean).join(' ');
        return `യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്. ട്രെയിൻ നമ്പർ ${trainNo}, ${trainName}, നിശ്ചിത സമയത്തേക്കാൾ ${mlDelayPhrase} വൈകിയാണ് ഓടുന്നത്. യാത്രക്കാർക്കുണ്ടായ അസൗകര്യത്തിൽ ഖേദിക്കുന്നു. നന്ദി.`;
      }
      case 'platform_change':
        return `യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്. ട്രെയിൻ നമ്പർ ${trainNo}, ${trainName}, ${mlOldPlatWord} പ്ലാറ്റ്ഫോമിലേക്ക് എത്തേണ്ടിയിരുന്ന, ഇനി മുതൽ ${mlPlatWord} പ്ലാറ്റ്ഫോമിലേക്ക് വരുന്നതാണ്. യാത്രക്കാർ ഈ മാറ്റം ശ്രദ്ധിക്കേണ്ടതാണ്. യാത്രക്കാർക്കുണ്ടായ അസൗകര്യത്തിൽ ഖേദിക്കുന്നു.`;
      case 'diverted':
        return divertedNamesPart
          ? `യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്. ട്രെയിൻ നമ്പർ ${trainNo}, ${trainName}, ${divertedNamesPart} വഴി തിരിച്ചുവിട്ടിരിക്കുന്നു${skippedNamesPart ? `, കൂടാതെ ${skippedNamesPart} വഴി കടന്നുപോകുന്നതല്ല` : ''}. യാത്രക്കാർക്കുണ്ടായ അസൗകര്യത്തിൽ ഖേദിക്കുന്നു. നന്ദി.`
          : `യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്. ട്രെയിൻ നമ്പർ ${trainNo}, ${trainName}, വഴി തിരിച്ചുവിട്ടിരിക്കുന്നു${skippedNamesPart ? `, കൂടാതെ ${skippedNamesPart} വഴി കടന്നുപോകുന്നതല്ല` : ''}. യാത്രക്കാർക്കുണ്ടായ അസൗകര്യത്തിൽ ഖേദിക്കുന്നു. നന്ദി.`;
      case 'cancelled':
        return `യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്. ട്രെയിൻ നമ്പർ ${trainNo}, ${trainName}, ${from} മുതൽ ${to} വരെ പോകുന്ന, റദ്ദാക്കിയിരിക്കുന്നു. യാത്രക്കാർക്കുണ്ടായ അസൗകര്യത്തിൽ ഖേദിക്കുന്നു. നന്ദി.`;
      default:
        return `യാത്രക്കാരുടെ ശ്രദ്ധയ്ക്ക്. വണ്ടി നമ്പർ ${trainNo}, ${trainName}, ${from} മുതൽ ${viaPart ? viaPart + ', ' : ''}${to} വരെ പോകുന്ന, അല്പ സമയത്തിനകം പ്ലാറ്റ്‌ഫോം നമ്പർ ${pfNum} ലേക്ക് എത്തിച്ചേരുന്നതാണ്. നന്ദി.`;
    }
  }

  return '';
  };

  const baseText = buildText();
  if (isUrgent && OPENING_PHRASE[lang] && baseText.startsWith(OPENING_PHRASE[lang].normal)) {
    return OPENING_PHRASE[lang].urgent + baseText.slice(OPENING_PHRASE[lang].normal.length);
  }
  return baseText;
};

const LANG_DISPLAY_NAMES = {
  te: 'TELUGU (తెలుగు)',
  hi: 'HINDI (हिन्दी)',
  en: 'ENGLISH',
  ta: 'TAMIL (தமிழ்)',
  ml: 'MALAYALAM (മലയാളം)',
};

function StationAnnouncementCard({ langCode, text, fontClass, progress = 0, isActive = false, isCompleted = false, audioPending = false }) {
  const graphemes = useMemo(() => {
    if (!text) return [];
    try {
      if (typeof Intl !== 'undefined' && Intl.Segmenter) {
        const seg = new Intl.Segmenter(langCode || 'en', { granularity: 'grapheme' });
        return Array.from(seg.segment(text), (s) => s.segment);
      }
    } catch (e) {
      // fallback
    }
    return Array.from(text);
  }, [text, langCode]);

  const isLit = isCompleted || progress >= 0.999;
  const isUnlit = progress <= 0;

  let litPart = '';
  let unlitPart = text;

  if (isLit) {
    litPart = text;
    unlitPart = '';
  } else if (!isUnlit && graphemes.length > 0) {
    const litCount = Math.min(graphemes.length, Math.floor(progress * graphemes.length));
    litPart = graphemes.slice(0, litCount).join('');
    unlitPart = graphemes.slice(litCount).join('');
  }

  return (
    <div
      className={`w-full rounded-lg px-4 py-3 sm:py-3.5 transition-colors duration-150 border bg-zinc-950/40 ${
        isActive
          ? 'border-white/35'
          : isLit
          ? 'border-white/25'
          : 'border-white/15'
      }`}
    >
      {/* Header bar: Language Label & Clean State (Locked height so status swaps never shift layout) */}
      <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 select-none font-sans">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans leading-4">
          {LANG_DISPLAY_NAMES[langCode] || langCode.toUpperCase()}
        </span>
        <div className="h-4 flex items-center justify-end shrink-0">
          {isActive ? (
            <span className="inline-flex items-center gap-1.5 text-[10px] leading-4 font-medium uppercase tracking-wider text-sky-400 font-sans">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
              Broadcasting Now
            </span>
          ) : isLit ? (
            <span className="inline-flex items-center gap-1 text-[10px] leading-4 font-medium uppercase tracking-wider text-emerald-400 font-sans">
              <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
              </svg>
              Broadcast Complete
            </span>
          ) : audioPending ? (
            <span className="text-[10px] leading-4 font-medium uppercase tracking-wider text-amber-400/90 font-sans">
              Script Ready • Audio Pending
            </span>
          ) : (
            <span className="text-[10px] leading-4 font-medium uppercase tracking-wider text-zinc-600 font-sans">
              Standby
            </span>
          )}
        </div>
      </div>

      {/* Real-time Spoken Text (Uniform font-normal across Standby/Active/Complete so box size never jumps) */}
      <p className={`text-[15px] sm:text-base leading-relaxed antialiased tracking-normal font-normal ${fontClass}`}>
        {litPart && (
          <span className="text-white">
            {litPart}
          </span>
        )}
        {unlitPart && (
          <span className="text-zinc-500">
            {unlitPart}
          </span>
        )}
      </p>
    </div>
  );
}

const IST_TIME_FORMATTER_AUTO = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function getIstMinutesForAuto() {
  const parts = IST_TIME_FORMATTER_AUTO.formatToParts(new Date());
  const map = {};
  parts.forEach((p) => { map[p.type] = p.value; });
  return (parseInt(map.hour || '0', 10) || 0) * 60 + (parseInt(map.minute || '0', 10) || 0);
}

function parseHHMMToMinutes(hhmm) {
  if (!hhmm || !hhmm.includes(':')) return 0;
  const [h, m] = hhmm.split(':');
  return (parseInt(h, 10) || 0) * 60 + (parseInt(m, 10) || 0);
}

/**
 * Builds an authentic CRIS/IPIS back-to-back automated station announcement cycle:
 * Interleaves active/upcoming train movements, coach rake guidance, RPF safety alerts,
 * and language-matched commercial audio+video spots while preserving manual overrides.
 */
function buildStationAutoQueue({ station, trains, commercialAds, securityAlerts, liveOverrides, customRakes }) {
  if (!station) return [];
  const stationLangs = station.languages || ['te', 'hi', 'en'];
  const nowMin = getIstMinutesForAuto();

  const sortedTrains = (trains || []).map((train) => {
    const staMin = parseHHMMToMinutes(train.sta || '06:45');
    let diffMin = staMin - nowMin;
    if (diffMin < -60) diffMin += 1440;
    if (diffMin >= 1380) diffMin -= 1440;
    const hasOverride = Boolean(liveOverrides?.[train.no]?.isManual);
    const tier = hasOverride || (diffMin >= -10 && diffMin <= 15) ? 0 : diffMin < -10 ? 2 : 1;
    const sortDelta = diffMin < -10 ? diffMin + 1440 : diffMin;
    return { train, diffMin, tier, sortDelta };
  }).sort((a, b) => (a.tier !== b.tier ? a.tier - b.tier : a.sortDelta - b.sortDelta));

  const activeTrains = sortedTrains.slice(0, Math.min(5, sortedTrains.length));
  const readyAlerts = (securityAlerts || []).filter((alert) =>
    stationLangs.some((l) => hasSecurityAlertAudio(alert.id, l))
  );
  const availableAds = [...(commercialAds || [])].sort((a, b) => (b.videoSrc ? 1 : 0) - (a.videoSrc ? 1 : 0));

  const queue = [];
  let alertCursor = 0;
  let adCursor = 0;

  activeTrains.forEach(({ train, diffMin }, idx) => {
    const ov = liveOverrides?.[train.no] || null;
    const coaches = customRakes?.[train.no] ? [...customRakes[train.no]] : [...(train.coaches || [])];

    const rawPf = parseInt(((ov?.platform || train.platform || 'PF 1').replace(/\D/g, '')), 10) || 1;
    const clampedPf = `PF ${Math.min(station.platforms || 10, Math.max(1, rawPf))}`;

    const [schedH, schedM] = (train.sta || '06:45').split(':');
    const scheduledHours = schedH || '06';
    const scheduledMins = schedM || '45';

    let phase = 'approaching';
    if (ov?.phase) {
      phase = ov.phase;
    } else if (diffMin >= -10 && diffMin <= 0) {
      phase = train.toKey === station.audioKey ? 'terminated' : 'arrival';
    } else if (diffMin > 0 && diffMin <= 15) {
      phase = 'approaching';
    } else if (train.fromKey === station.audioKey) {
      phase = 'departure';
    } else {
      phase = idx % 2 === 0 ? 'approaching' : 'arrival';
    }

    const [custH, custM] = (ov?.etaTime || train.sta || '06:45').split(':');
    const phaseLabel =
      LIVE_MOVEMENT_PHASES.find((p) => p.id === phase)?.label ||
      ALERTS_EXCEPTIONS_PHASES.find((p) => p.id === phase)?.label ||
      phase;

    queue.push({
      id: `mv-${train.no}-${idx}`,
      category: 'movement',
      train,
      phase,
      platform: clampedPf,
      coaches,
      scheduledHours,
      scheduledMins,
      customHours: ov ? (custH || scheduledHours) : scheduledHours,
      customMins: ov ? (custM || scheduledMins) : scheduledMins,
      delayHours: ov?.delayHours || 0,
      delayMinutes: ov?.delayMinutes || 0,
      skippedViaStations: ov?.skippedViaStations || [],
      divertedAddedStations: ov?.divertedAddedStations || [],
      isUrgent: phase === 'cancelled' || phase === 'platform_change' || phase === 'diverted',
      shortLabel: `${train.no} ${train.name} • ${phaseLabel}`,
    });

    if (coaches.length > 2 && phase !== 'cancelled' && (idx % 2 === 0 || activeTrains.length <= 2)) {
      queue.push({
        id: `cg-${train.no}-${idx}`,
        category: 'coach',
        train,
        phase: 'arrival',
        platform: clampedPf,
        coaches,
        scheduledHours,
        scheduledMins,
        customHours: scheduledHours,
        customMins: scheduledMins,
        delayHours: 0,
        delayMinutes: 0,
        skippedViaStations: [],
        divertedAddedStations: [],
        coachGuidanceMode: 'full_rake',
        isUrgent: false,
        shortLabel: `${train.no} Coach Position`,
      });
    }

    if ((idx % 2 === 1 || idx === activeTrains.length - 1) && readyAlerts.length > 0) {
      const alert = readyAlerts[alertCursor % readyAlerts.length];
      alertCursor += 1;
      queue.push({
        id: `sec-${alert.id}-${idx}`,
        category: 'security',
        securityAlertId: alert.id,
        isUrgent: false,
        shortLabel: `RPF Safety • ${alert.title}`,
      });
    }

    if (availableAds.length > 0 && (idx % 2 === 0 || idx === activeTrains.length - 1)) {
      const ad = availableAds[adCursor % availableAds.length];
      adCursor += 1;
      queue.push({
        id: `ad-${ad.id}-${idx}`,
        category: 'commercial',
        commercialAd: ad,
        isUrgent: false,
        shortLabel: `Ad Spot • ${ad.sponsor}`,
      });
    }
  });

  return queue;
}

export default function TransitConsolePage({ onBackToLanding, activeMode, onSelectMode }) {
  const [selectedStation, setSelectedStation] = useState(RAILWAY_JUNCTIONS[0]); // Default: Secunderabad Junction (SC)
  const [isStationDropdownOpen, setIsStationDropdownOpen] = useState(false);
  const [stationSearchQuery, setStationSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(ANNOUNCEMENT_CATEGORIES[0].id);
  const [isCategoryDropdownOpen, setIsCategoryDropdownOpen] = useState(false);
  const [selectedTrain, setSelectedTrain] = useState(RAILWAY_TRAINS[0]);
  const [isTrainDropdownOpen, setIsTrainDropdownOpen] = useState(false);
  const [trainSearchQuery, setTrainSearchQuery] = useState('');
  const [selectedPhase, setSelectedPhase] = useState('arrival');
  const [phasePage, setPhasePage] = useState(0); // 0: Live Movement (5), 1: Alerts & Exceptions (4)
  const [selectedPlatform, setSelectedPlatform] = useState('PF 1');
  const [scheduledHours, setScheduledHours] = useState('06');
  const [scheduledMins, setScheduledMins] = useState('45');
  const [customHours, setCustomHours] = useState('06');
  const [customMins, setCustomMins] = useState('45');
  const [platformPage, setPlatformPage] = useState(0); // 0: PF 1-8, 1: PF 9-16, 2: PF 17-24
  const [selectedLanguages, setSelectedLanguages] = useState(['te', 'hi', 'en']); // Native Telugu + Hindi + English all active by default
  const [skippedViaStations, setSkippedViaStations] = useState([]);
  const [divertedAddedStations, setDivertedAddedStations] = useState([]);
  const [isDivertedDropdownOpen, setIsDivertedDropdownOpen] = useState(false);
  const [divertedSearchQuery, setDivertedSearchQuery] = useState('');
  const [coachGuidanceMode, setCoachGuidanceMode] = useState('full_rake'); // 'full_rake' | 'front_rear'
  const [selectedSpotCoach, setSelectedSpotCoach] = useState('GS');
  const [coachPlacement, setCoachPlacement] = useState('front'); // 'front' | 'rear'
  const [committedCoaches, setCommittedCoaches] = useState(() => [...(RAILWAY_TRAINS[0]?.coaches || [])]);
  const [draftCoaches, setDraftCoaches] = useState(() => [...(RAILWAY_TRAINS[0]?.coaches || [])]);
  const [isEditingRake, setIsEditingRake] = useState(false);
  const [dragCoachIdx, setDragCoachIdx] = useState(null);
  const [editingCoachIndex, setEditingCoachIndex] = useState(null);
  const [isAddCoachOpen, setIsAddCoachOpen] = useState(false);
  const [newCoachPrefix, setNewCoachPrefix] = useState('B');
  const [newCoachNumber, setNewCoachNumber] = useState('1');
  const [isCoachPrefixOpen, setIsCoachPrefixOpen] = useState(false);
  const [isCoachNumberOpen, setIsCoachNumberOpen] = useState(false);
  const [selectedSecurityAlert, setSelectedSecurityAlert] = useState(SECURITY_ALERTS[0].id);
  const [selectedCommercialId, setSelectedCommercialId] = useState(COMMERCIAL_ADS[0]?.id || '');
  const [commercialSearchQuery, setCommercialSearchQuery] = useState('');
  const [commercialPlaybackTime, setCommercialPlaybackTime] = useState({ current: 0, total: COMMERCIAL_ADS[0]?.durationSec || 17 });
  const [commercialSyncState, setCommercialSyncState] = useState({
    isPlaying: false,
    adId: null,
    adClipActive: false,
    clipTime: 0,
  });
  const [liveTrainOverrides, setLiveTrainOverrides] = useState({});
  const [customTrainRakes, setCustomTrainRakes] = useState({});
  const [systemMode, setSystemMode] = useState('manual'); // 'manual' | 'auto'
  const [isAutoRunning, setIsAutoRunning] = useState(false);
  const [autoStepIndex, setAutoStepIndex] = useState(0);
  const [autoCooldownSec, setAutoCooldownSec] = useState(0);
  const [isBroadcastingActive, setIsBroadcastingActive] = useState(false);
  const [broadcastProgress, setBroadcastProgress] = useState({
    activeLang: null,
    langProgress: {},
  });
  const lastProgressUpdateRef = useRef(0);
  const railwayPlayerRef = useRef(null);
  const autoRunningRef = useRef(false);
  const autoSessionRef = useRef(0);
  const autoCooldownTimeoutRef = useRef(null);
  const autoCooldownIntervalRef = useRef(null);
  const autoStepIndexRef = useRef(0);
  const autoQueueRef = useRef([]);
  const dropdownRef = useRef(null);
  const categoryDropdownRef = useRef(null);
  const stationDropdownRef = useRef(null);
  const divertedDropdownRef = useRef(null);
  const coachPrefixRef = useRef(null);
  const coachNumberRef = useRef(null);
  const customMinsRef = useRef(null);

  const clearAutoTimers = () => {
    if (autoCooldownTimeoutRef.current) {
      clearTimeout(autoCooldownTimeoutRef.current);
      autoCooldownTimeoutRef.current = null;
    }
    if (autoCooldownIntervalRef.current) {
      clearInterval(autoCooldownIntervalRef.current);
      autoCooldownIntervalRef.current = null;
    }
    setAutoCooldownSec(0);
  };

  // Stop any active audio broadcast and auto scheduler timers on unmount
  useEffect(() => {
    return () => {
      autoSessionRef.current += 1;
      autoRunningRef.current = false;
      clearAutoTimers();
      if (railwayPlayerRef.current) {
        railwayPlayerRef.current.stop();
      }
    };
  }, []);

  // Ensure commercial video sync state cleanly resets whenever any broadcast stops
  useEffect(() => {
    if (!isBroadcastingActive) {
      setCommercialSyncState({
        isPlaying: false,
        adId: null,
        adClipActive: false,
        clipTime: 0,
      });
    }
  }, [isBroadcastingActive]);

  // Dynamic platforms based on selected Junction (Max 24)
  const currentPlatforms = Array.from({ length: selectedStation.platforms }, (_, i) => `PF ${i + 1}`);
  const totalPlatformPages = Math.max(1, Math.ceil(currentPlatforms.length / 8));

  const handleSelectPhase = (phaseId) => {
    if (railwayPlayerRef.current) {
      railwayPlayerRef.current.stop();
    }
    setIsBroadcastingActive(false);
    setBroadcastProgress({ activeLang: null, langProgress: {} });
    setSelectedPhase(phaseId);
    // Lock platform strictly to assigned platform when not in platform_change
    if (phaseId !== 'platform_change' && selectedTrain) {
      setSelectedPlatform(selectedTrain.platform || 'PF 1');
    }
  };

  const toggleLanguage = (id) => {
    if (railwayPlayerRef.current) {
      railwayPlayerRef.current.stop();
    }
    setIsBroadcastingActive(false);
    setBroadcastProgress({ activeLang: null, langProgress: {} });
    setSelectedLanguages((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev; // Keep at least one active language
        return prev.filter((item) => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const handleSelectTrain = (train, targetStation = selectedStation) => {
    if (railwayPlayerRef.current) {
      railwayPlayerRef.current.stop();
    }
    setIsBroadcastingActive(false);
    setBroadcastProgress({ activeLang: null, langProgress: {} });
    setSelectedTrain(train);
    if (train.platform) {
      const pfNum = parseInt(train.platform.replace('PF ', ''), 10);
      if (!isNaN(pfNum) && pfNum <= targetStation.platforms) {
        setSelectedPlatform(train.platform);
      } else {
        setSelectedPlatform('PF 1');
      }
    }
    if (train.sta) {
      const [h, m] = train.sta.split(':');
      const hh = h || '00';
      const mm = m || '00';
      setScheduledHours(hh);
      setScheduledMins(mm);
      setCustomHours(hh);
      setCustomMins(mm);
    }
    setIsTrainDropdownOpen(false);
    setTrainSearchQuery('');
    setSkippedViaStations([]);
    setDivertedAddedStations([]);
    setIsDivertedDropdownOpen(false);
    setDivertedSearchQuery('');
    const nextCoaches = customTrainRakes[train.no]
      ? [...customTrainRakes[train.no]]
      : [...(train.coaches || [])];
    setCommittedCoaches(nextCoaches);
    setDraftCoaches(nextCoaches);
    setIsEditingRake(false);
    setDragCoachIdx(null);
    setEditingCoachIndex(null);
    setIsAddCoachOpen(false);
    if (nextCoaches.length > 0 && !nextCoaches.includes(selectedSpotCoach)) {
      setSelectedSpotCoach(nextCoaches.includes('GS') ? 'GS' : (nextCoaches.find((c) => c !== 'ENG' && c !== 'DTC') || nextCoaches[0]));
    }
  };

  const handleSelectStation = (station) => {
    autoSessionRef.current += 1;
    autoRunningRef.current = false;
    setIsAutoRunning(false);
    clearAutoTimers();
    setAutoStepIndex(0);
    autoStepIndexRef.current = 0;

    if (railwayPlayerRef.current) {
      railwayPlayerRef.current.stop();
    }
    setIsBroadcastingActive(false);
    setBroadcastProgress({ activeLang: null, langProgress: {} });
    setSelectedStation(station);
    setLiveTrainOverrides({});
    setIsStationDropdownOpen(false);
    setStationSearchQuery('');
    setSkippedViaStations([]);
    setDivertedAddedStations([]);
    setIsDivertedDropdownOpen(false);
    setDivertedSearchQuery('');
    
    // Dynamically apply official Indian Railways language policy for this station
    const newLangs = station.languages || ['hi', 'en'];
    setSelectedLanguages(newLangs);

    // Auto clamp selected platform if it exceeds new junction's platform capacity
    const currentNum = parseInt(selectedPlatform.replace('PF ', ''), 10);
    if (isNaN(currentNum) || currentNum > station.platforms) {
      setSelectedPlatform('PF 1');
      setPlatformPage(0);
    } else {
      const page = Math.floor((currentNum - 1) / 8);
      const maxP = Math.max(0, Math.ceil(station.platforms / 8) - 1);
      setPlatformPage(Math.min(maxP, page));
    }

    // Auto switch to a train that serves this station if current train does not
    if (!doesTrainServeStation(selectedTrain, station)) {
      const matchingTrain = RAILWAY_TRAINS.find((t) => doesTrainServeStation(t, station));
      if (matchingTrain) {
        handleSelectTrain(matchingTrain, station);
      }
    }
  };

  const stopActiveBroadcast = () => {
    if (railwayPlayerRef.current) {
      railwayPlayerRef.current.stop();
    }
    setIsBroadcastingActive(false);
    setBroadcastProgress({ activeLang: null, langProgress: {} });
  };

  // Operational Logic for Via Route Visibility:
  // VIA ON (Arrival, Halting): Regular Via Stations
  // DIVERTED: Dual Input (Regular Route skip [x] + New Alternate Diverted Stations)
  const isMovementCategory = selectedCategory === 'movement';
  const isViaRouteActive = isMovementCategory && ['arrival', 'halting', 'diverted'].includes(selectedPhase);
  const isDiverted = isMovementCategory && selectedPhase === 'diverted';
  const regularViaStations = selectedTrain?.via || [];
  const remainingRegularVia = regularViaStations.filter((s) => !skippedViaStations.includes(s));
  const isRegularViaVisible = isMovementCategory && ['arrival', 'halting'].includes(selectedPhase) && regularViaStations.length > 0;
  const isDivertedPanelVisible = isMovementCategory && isDiverted;
  const activeViaStations = isDiverted
    ? (divertedAddedStations.length > 0
        ? divertedAddedStations.map((s) => `${s.name} (${s.code})`)
        : (skippedViaStations.length > 0 ? remainingRegularVia : []))
    : (isRegularViaVisible ? regularViaStations : []);

  // Operational Logic: Platform change requires selecting a DIFFERENT PF; Diverted allows either skipping OR adding stations (with >=1 active route station)
  const rawAssignedPfNum = parseInt((selectedTrain?.platform || 'PF 1').replace(/\D/g, ''), 10) || 1;
  const assignedPlatform = rawAssignedPfNum <= selectedStation.platforms ? `PF ${rawAssignedPfNum}` : 'PF 1';
  const isPlatformChangeActive = isMovementCategory && selectedPhase === 'platform_change';
  const isPlatformChangePending = isPlatformChangeActive && selectedPlatform === assignedPlatform;
  const isPlatformSelectable = isPlatformChangeActive || (selectedCategory === 'coach' && !isEditingRake);
  const hasDiversionAction = divertedAddedStations.length > 0 || skippedViaStations.length > 0;
  const isDivertedSelectionPending = isDiverted && (!hasDiversionAction || activeViaStations.length === 0);
  const isRakeEditLocked = selectedCategory === 'coach' && isEditingRake;

  // Dynamic Commercial Ad Inventory scoped automatically to selected junction's active languages
  const stationLangOrder = selectedStation.languages || ['te', 'hi', 'en'];
  const stationCommercialAds = useMemo(() => {
    const matching = COMMERCIAL_ADS.filter(
      (ad) => ad.lang === 'all' || stationLangOrder.includes(ad.lang)
    );
    return matching.sort((a, b) => {
      const idxA = stationLangOrder.indexOf(a.lang);
      const idxB = stationLangOrder.indexOf(b.lang);
      const rankA = idxA === -1 ? 99 : idxA;
      const rankB = idxB === -1 ? 99 : idxB;
      return rankA - rankB;
    });
  }, [stationLangOrder]);

  const filteredCommercialAds = useMemo(() => {
    const q = commercialSearchQuery.trim().toLowerCase();
    if (!q) return stationCommercialAds;
    return stationCommercialAds.filter(
      (ad) =>
        ad.title.toLowerCase().includes(q) ||
        ad.sponsor.toLowerCase().includes(q) ||
        ad.category.toLowerCase().includes(q) ||
        ad.langLabel.toLowerCase().includes(q)
    );
  }, [stationCommercialAds, commercialSearchQuery]);

  const activeCommercialAd =
    stationCommercialAds.find((ad) => ad.id === selectedCommercialId) ||
    stationCommercialAds[0] ||
    null;

  const stationVideoAds = useMemo(
    () => stationCommercialAds.filter((ad) => Boolean(ad.videoSrc)),
    [stationCommercialAds]
  );

  const displayCommercialAd = useMemo(() => {
    if (commercialSyncState.isPlaying && commercialSyncState.adId) {
      return COMMERCIAL_ADS.find((ad) => ad.id === commercialSyncState.adId) || activeCommercialAd;
    }
    if (selectedCategory === 'commercial' && activeCommercialAd) {
      return activeCommercialAd;
    }
    return stationCommercialAds.find((ad) => ad.videoSrc) || activeCommercialAd || COMMERCIAL_ADS[0];
  }, [commercialSyncState.isPlaying, commercialSyncState.adId, selectedCategory, activeCommercialAd, stationCommercialAds]);

  const isCommercialMissingForStation = selectedCategory === 'commercial' && !activeCommercialAd;
  const isBroadcastBlocked = isPlatformChangePending || isDivertedSelectionPending || isRakeEditLocked || isCommercialMissingForStation;
  const isEffectiveUrgent = selectedCategory === 'movement' && ['platform_change', 'diverted', 'cancelled'].includes(selectedPhase);

  const defaultTrainCoaches = selectedTrain?.coaches || [];
  const isRakeModified = committedCoaches.length !== defaultTrainCoaches.length || committedCoaches.some((c, i) => c !== defaultTrainCoaches[i]);

  const handleEnterRakeEdit = () => {
    stopActiveBroadcast();
    setDraftCoaches([...committedCoaches]);
    setIsEditingRake(true);
    setDragCoachIdx(null);
    setEditingCoachIndex(null);
    setIsAddCoachOpen(false);
  };

  const handleCancelRakeEdit = () => {
    setDraftCoaches([...committedCoaches]);
    setIsEditingRake(false);
    setDragCoachIdx(null);
    setEditingCoachIndex(null);
    setIsAddCoachOpen(false);
  };

  const handleSaveRakeChanges = () => {
    const cleaned = draftCoaches.length > 0 ? [...draftCoaches] : [...defaultTrainCoaches];
    setCommittedCoaches(cleaned);
    if (selectedTrain?.no) {
      setCustomTrainRakes((prev) => ({ ...prev, [selectedTrain.no]: cleaned }));
    }
    if (cleaned.length > 0 && !cleaned.includes(selectedSpotCoach)) {
      setSelectedSpotCoach(cleaned.includes('GS') ? 'GS' : (cleaned.find((c) => c !== 'ENG' && c !== 'DTC') || cleaned[0]));
    }
    setIsEditingRake(false);
    setDragCoachIdx(null);
    setEditingCoachIndex(null);
    setIsAddCoachOpen(false);
  };

  const handleResetDefaultRake = () => {
    stopActiveBroadcast();
    const def = [...defaultTrainCoaches];
    if (selectedTrain?.no) {
      setCustomTrainRakes((prev) => {
        const next = { ...prev };
        delete next[selectedTrain.no];
        return next;
      });
    }
    if (isEditingRake) {
      setDraftCoaches(def);
    } else {
      setCommittedCoaches(def);
      setDraftCoaches(def);
    }
    if (def.length > 0 && !def.includes(selectedSpotCoach)) {
      setSelectedSpotCoach(def.includes('GS') ? 'GS' : (def.find((c) => c !== 'ENG' && c !== 'DTC') || def[0]));
    }
  };

  const handleReverseDraftRake = () => {
    setDraftCoaches((prev) => [...prev].reverse());
    setEditingCoachIndex(null);
  };

  const handleMoveDraftCoach = (idx, dir) => {
    const targetIdx = idx + dir;
    setDraftCoaches((prev) => {
      if (targetIdx < 0 || targetIdx >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[idx];
      copy[idx] = copy[targetIdx];
      copy[targetIdx] = temp;
      return copy;
    });
    setEditingCoachIndex(null);
  };

  const handleDropDraftCoach = (dropIdx) => {
    if (dragCoachIdx === null || dragCoachIdx === dropIdx) {
      setDragCoachIdx(null);
      return;
    }
    setDraftCoaches((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(dragCoachIdx, 1);
      copy.splice(dropIdx, 0, moved);
      return copy;
    });
    setDragCoachIdx(null);
    setEditingCoachIndex(null);
  };

  const handleRemoveDraftCoach = (idx) => {
    setDraftCoaches((prev) => {
      if (prev.length <= 1) return prev;
      return prev.filter((_, i) => i !== idx);
    });
    if (editingCoachIndex === idx) {
      setEditingCoachIndex(null);
      setIsAddCoachOpen(false);
    }
  };

  const handleOpenCoachEditor = (idx = null) => {
    if (idx !== null && draftCoaches[idx]) {
      const code = draftCoaches[idx].toUpperCase();
      if (COACH_STANDALONE_TYPES.includes(code)) {
        setNewCoachPrefix(code);
        setNewCoachNumber('1');
      } else {
        const m = code.match(/^([A-Z]+?)(\d+)$/);
        if (m) {
          setNewCoachPrefix(ALL_COACH_PREFIXES.includes(m[1]) ? m[1] : 'B');
          setNewCoachNumber(String(Math.min(24, Math.max(1, parseInt(m[2], 10) || 1))));
        } else {
          setNewCoachPrefix('B');
          setNewCoachNumber('1');
        }
      }
      setEditingCoachIndex(idx);
      setIsAddCoachOpen(true);
    } else {
      setEditingCoachIndex(null);
      setIsAddCoachOpen((open) => !open);
    }
  };

  const handleApplyCoachBuilder = () => {
    const builtCode = COACH_STANDALONE_TYPES.includes(newCoachPrefix)
      ? newCoachPrefix
      : `${newCoachPrefix}${Math.min(24, Math.max(1, parseInt(newCoachNumber, 10) || 1))}`;

    setDraftCoaches((prev) => {
      if (editingCoachIndex !== null && editingCoachIndex >= 0 && editingCoachIndex < prev.length) {
        return prev.map((c, i) => (i === editingCoachIndex ? builtCode : c));
      }
      return insertCoachByType(prev, builtCode);
    });
    setEditingCoachIndex(null);
    setIsAddCoachOpen(false);
  };

  const handleToggleSkipRegularVia = (stn) => {
    stopActiveBroadcast();
    setSkippedViaStations((prev) =>
      prev.includes(stn) ? prev.filter((item) => item !== stn) : [...prev, stn]
    );
  };

  const handleAddDivertedStation = (stnObj) => {
    stopActiveBroadcast();
    setDivertedAddedStations((prev) => {
      if (prev.some((item) => item.code === stnObj.code)) return prev;
      return [...prev, stnObj];
    });
    setDivertedSearchQuery('');
  };

  const handleRemoveDivertedStation = (code) => {
    stopActiveBroadcast();
    setDivertedAddedStations((prev) => prev.filter((item) => item.code !== code));
  };

  // 100% Authentic CRIS RDSO Concatenative Audio Broadcast Engine Trigger
  const startBroadcastWithConfig = (cfg) => {
    const category = cfg.category;
    const train = cfg.train;
    const phase = cfg.phase || 'arrival';
    const coaches = cfg.coaches || [];
    const platform = cfg.platform || 'PF 1';
    const isUrgent = Boolean(cfg.isUrgent);
    const langs = cfg.langs || selectedStation.languages || ['te', 'hi', 'en'];
    const adSpot = cfg.commercialAd || null;
    const secAlertId = cfg.securityAlertId || selectedSecurityAlert;
    const isDiv = category === 'movement' && phase === 'diverted';
    const stepSkipped = cfg.skippedViaStations || [];
    const stepDivAdded = cfg.divertedAddedStations || [];

    const regVia = train?.via || [];
    const remRegVia = regVia.filter((s) => !stepSkipped.includes(s));
    const effActiveVia = isDiv
      ? (stepDivAdded.length > 0
          ? stepDivAdded.map((s) => `${s.name} (${s.code})`)
          : (stepSkipped.length > 0 ? remRegVia : []))
      : (category === 'movement' && ['arrival', 'halting'].includes(phase) ? regVia : []);

    // Close any open popovers & lock console inputs for the duration of broadcast
    setIsStationDropdownOpen(false);
    setIsCategoryDropdownOpen(false);
    setIsTrainDropdownOpen(false);
    setIsDivertedDropdownOpen(false);
    setIsCoachPrefixOpen(false);
    setIsCoachNumberOpen(false);

    let statusKey = 'arrival';
    if (category === 'coach') {
      statusKey = (cfg.coachGuidanceMode || 'full_rake') === 'front_rear' ? 'coach_front_rear' : 'coach_position';
    } else if (phase === 'approaching') statusKey = 'approaching';
    else if (phase === 'arrival') statusKey = 'arrival';
    else if (phase === 'halting') statusKey = 'halting';
    else if (phase === 'terminated') statusKey = 'terminated';
    else if (phase === 'departure') statusKey = 'ready_to_leave';
    else if (phase === 'delayed') statusKey = 'running_late';
    else if (phase === 'cancelled') statusKey = 'cancelled';
    else if (phase === 'platform_change') statusKey = 'platform_change';
    else if (phase === 'diverted') statusKey = 'diverted';

    const platNumber = platform.replace(/\D/g, '') || '1';
    const oldPlatNumber = (train?.platform || 'PF 1').replace(/\D/g, '') || '1';

    const viaAudioKeys = (isDiv && stepDivAdded.length > 0)
      ? stepDivAdded.map((s) => s.audioKey).filter(Boolean)
      : effActiveVia.map((s) => {
          const match = s.match(/\(([A-Z]+)\)/);
          const code = match ? match[1] : s.trim().toUpperCase();
          const st = DIVERSION_STATION_OPTIONS.find((j) => j.code === code) || RAILWAY_JUNCTIONS.find((j) => j.code === code);
          return st ? st.audioKey : '';
        }).filter(Boolean);

    const skippedAudioKeys = isDiv
      ? stepSkipped.map((s) => {
          const match = s.match(/\(([A-Z]+)\)/);
          const code = match ? match[1] : s.trim().toUpperCase();
          const st = DIVERSION_STATION_OPTIONS.find((j) => j.code === code) || RAILWAY_JUNCTIONS.find((j) => j.code === code);
          return st ? st.audioKey : '';
        }).filter(Boolean)
      : [];

    const langKeyMap = {
      te: 'telugu',
      hi: 'hindi',
      en: 'english',
      ta: 'tamil',
      ml: 'malayalam',
    };

    const structuredSequence = [
      { src: '/audio_assets/mic_chirp.mp3', isChirp: true, lang: null },
    ];
    let playedLangs = langs;

    if (category === 'commercial') {
      if (!adSpot) return;
      playedLangs = [adSpot.lang];
      structuredSequence.push({
        src: adSpot.src,
        lang: adSpot.lang,
      });
    } else if (category === 'security') {
      const readyLangs = langs.filter((l) => hasSecurityAlertAudio(secAlertId, l));
      if (readyLangs.length === 0) return;
      playedLangs = readyLangs;
      readyLangs.forEach((langCode, idx) => {
        if (idx > 0) {
          structuredSequence.push({
            src: '/audio_assets/mic_chirp.mp3',
            isChirp: true,
            lang: null,
          });
        }
        const clipPath = getSecurityAlertAudioClip(secAlertId, langCode);
        if (clipPath) {
          structuredSequence.push({
            src: clipPath,
            lang: langCode,
          });
        }
      });
    } else {
      langs.forEach((langCode, idx) => {
        const langKey = langKeyMap[langCode] || 'english';
        const langSeq = buildRailwayAudioSequence({
          language: langKey,
          trainNumber: train?.no || '12723',
          trainKey: train?.trainKey || 'telangana_express',
          fromStation: train?.fromKey || 'hyderabad',
          toStation: train?.toKey || 'new_delhi',
          viaStations: viaAudioKeys,
          skippedStations: skippedAudioKeys,
          coaches,
          spotCoach: cfg.spotCoach || 'GS',
          coachPlacement: cfg.coachPlacement || 'front',
          platform: platNumber,
          oldPlatform: oldPlatNumber,
          status: statusKey,
          isUrgent,
          delayHours: cfg.delayHours || 0,
          delayMinutes: cfg.delayMinutes || 0,
          depHours: cfg.customHours || cfg.scheduledHours || '06',
          depMins: cfg.customMins || cfg.scheduledMins || '45',
        });

        const contentClips = langSeq.filter((f) => {
          const path = typeof f === 'string' ? f : (f?.src || '');
          return path !== '/audio_assets/mic_chirp.mp3';
        });

        if (idx > 0) {
          structuredSequence.push({
            src: '/audio_assets/mic_chirp.mp3',
            isChirp: true,
            lang: null,
          });
        }

        contentClips.forEach((clip) => {
          if (clip && typeof clip === 'object' && typeof clip.pauseMs === 'number') {
            structuredSequence.push({
              pauseMs: clip.pauseMs,
              lang: langCode,
            });
            return;
          }
          const path = typeof clip === 'string' ? clip : (clip?.src || '');
          structuredSequence.push({
            src: path,
            lang: langCode,
          });
        });
      });
    }

    structuredSequence.push({
      src: '/audio_assets/mic_chirp.mp3',
      isChirp: true,
      lang: null,
    });

    const captureAutoSession = cfg.source === 'auto' ? cfg.autoSessionId : null;

    const onProgress = ({ activeLang, langProgress, current, total, file, clipTime }) => {
      const now = performance.now();
      if (now - lastProgressUpdateRef.current > 30) {
        lastProgressUpdateRef.current = now;
        setBroadcastProgress({
          activeLang,
          langProgress: { ...langProgress },
        });
        if (category === 'commercial') {
          if (typeof total === 'number' && total > 0) {
            setCommercialPlaybackTime({
              current: Math.min(total, current || 0),
              total,
            });
          }
          const isMatchingAdClip = Boolean(adSpot?.src && file === adSpot.src);
          setCommercialSyncState({
            isPlaying: true,
            adId: adSpot?.id || null,
            adClipActive: isMatchingAdClip,
            clipTime: isMatchingAdClip ? (clipTime || 0) : 0,
          });
        }
      }
    };

    const scheduleNextAutoBroadcast = (sessionToken) => {
      if (!autoRunningRef.current || autoSessionRef.current !== sessionToken) return;
      clearAutoTimers();
      let remaining = 4;
      setAutoCooldownSec(remaining);

      autoCooldownIntervalRef.current = setInterval(() => {
        if (!autoRunningRef.current || autoSessionRef.current !== sessionToken) {
          clearAutoTimers();
          return;
        }
        remaining -= 1;
        setAutoCooldownSec(Math.max(0, remaining));
      }, 1000);

      autoCooldownTimeoutRef.current = setTimeout(() => {
        clearAutoTimers();
        if (!autoRunningRef.current || autoSessionRef.current !== sessionToken) return;
        const q = autoQueueRef.current || [];
        if (q.length === 0) return;
        const nextIdx = (autoStepIndexRef.current + 1) % q.length;
        runAutoQueueStep(nextIdx, sessionToken);
      }, 4000);
    };

    const onEnded = () => {
      setIsBroadcastingActive(false);
      const allDone = {};
      playedLangs.forEach((l) => { allDone[l] = 1.0; });
      setBroadcastProgress({ activeLang: null, langProgress: allDone });
      if (category === 'commercial') {
        setCommercialPlaybackTime((prev) => ({ ...prev, current: prev.total }));
      }
      if (cfg.source === 'auto' && captureAutoSession !== null) {
        scheduleNextAutoBroadcast(captureAutoSession);
      }
    };

    if (cfg.source === 'manual' && category === 'movement' && train?.no) {
      setLiveTrainOverrides((prev) => ({
        ...prev,
        [train.no]: {
          isManual: true,
          phase,
          platform,
          delayHours: cfg.delayHours || 0,
          delayMinutes: cfg.delayMinutes || 0,
          etaTime: `${String(cfg.customHours || cfg.scheduledHours || '06').padStart(2, '0')}:${String(cfg.customMins || cfg.scheduledMins || '45').padStart(2, '0')}`,
          skippedViaStations: stepSkipped,
          divertedAddedStations: stepDivAdded,
        },
      }));
    }

    const onError = (err) => {
      console.warn('Railway PA Announcement Error:', err);
      setIsBroadcastingActive(false);
      setBroadcastProgress({ activeLang: null, langProgress: {} });
      if (cfg.source === 'auto' && captureAutoSession !== null) {
        scheduleNextAutoBroadcast(captureAutoSession);
      }
    };

    if (!railwayPlayerRef.current) {
      railwayPlayerRef.current = new RailwayAnnouncementPlayer({
        onProgress,
        onEnded,
        onError,
      });
    } else {
      railwayPlayerRef.current.onProgress = onProgress;
      railwayPlayerRef.current.onEnded = onEnded;
      railwayPlayerRef.current.onError = onError;
    }

    setBroadcastProgress({ activeLang: null, langProgress: {} });
    if (category === 'commercial') {
      setCommercialPlaybackTime({
        current: 0,
        total: adSpot?.durationSec || 17,
      });
      setCommercialSyncState({
        isPlaying: true,
        adId: adSpot?.id || null,
        adClipActive: false,
        clipTime: 0,
      });
    } else {
      setCommercialSyncState({
        isPlaying: false,
        adId: null,
        adClipActive: false,
        clipTime: 0,
      });
    }
    setIsBroadcastingActive(true);

    railwayPlayerRef.current.play({
      sequence: structuredSequence,
      withChime: category !== 'commercial',
      withAmbience: true,
      withChirp: false,
    }).catch((err) => {
      console.warn('PA Play error:', err);
      setIsBroadcastingActive(false);
      setBroadcastProgress({ activeLang: null, langProgress: {} });
      if (cfg.source === 'auto' && captureAutoSession !== null) {
        scheduleNextAutoBroadcast(captureAutoSession);
      }
    });
  };

  const applyAutoStepToUi = (step) => {
    if (!step) return;
    setSelectedCategory(step.category);
    setIsEditingRake(false);
    setIsAddCoachOpen(false);
    setEditingCoachIndex(null);

    if (step.category === 'commercial' && step.commercialAd) {
      setSelectedCommercialId(step.commercialAd.id);
      setCommercialPlaybackTime({ current: 0, total: step.commercialAd.durationSec || 17 });
      return;
    }

    if (step.category === 'security' && step.securityAlertId) {
      setSelectedSecurityAlert(step.securityAlertId);
      return;
    }

    if (step.train) {
      setSelectedTrain(step.train);
      setSelectedPlatform(step.platform || 'PF 1');
      const nextCoaches = [...(step.coaches || step.train.coaches || [])];
      setCommittedCoaches(nextCoaches);
      setDraftCoaches(nextCoaches);
      setScheduledHours(step.scheduledHours || '06');
      setScheduledMins(step.scheduledMins || '45');
      setCustomHours(step.customHours || step.scheduledHours || '06');
      setCustomMins(step.customMins || step.scheduledMins || '45');
      setSkippedViaStations(step.skippedViaStations || []);
      setDivertedAddedStations(step.divertedAddedStations || []);

      if (step.category === 'coach') {
        setCoachGuidanceMode(step.coachGuidanceMode || 'full_rake');
      } else {
        const nextPhase = step.phase || 'approaching';
        setSelectedPhase(nextPhase);
        setPhasePage(ALERTS_EXCEPTIONS_PHASES.some((p) => p.id === nextPhase) ? 1 : 0);
      }
    }
  };

  const runAutoQueueStep = (targetIdx, sessionToken) => {
    if (!autoRunningRef.current || autoSessionRef.current !== sessionToken) return;
    const q = autoQueueRef.current || [];
    if (q.length === 0) {
      autoRunningRef.current = false;
      setIsAutoRunning(false);
      return;
    }
    const safeIdx = ((targetIdx % q.length) + q.length) % q.length;
    const step = q[safeIdx];
    autoStepIndexRef.current = safeIdx;
    setAutoStepIndex(safeIdx);
    applyAutoStepToUi(step);

    startBroadcastWithConfig({
      ...step,
      source: 'auto',
      autoSessionId: sessionToken,
      langs: selectedStation.languages || ['te', 'hi', 'en'],
    });
  };

  const stopAutoSystem = () => {
    autoSessionRef.current += 1;
    autoRunningRef.current = false;
    setIsAutoRunning(false);
    clearAutoTimers();
    stopActiveBroadcast();
  };

  const handleStartAutoPa = () => {
    if (isAutoRunning) return;
    stopActiveBroadcast();
    clearAutoTimers();
    const q = autoQueueRef.current || [];
    if (q.length === 0) return;

    setSystemMode('auto');
    autoSessionRef.current += 1;
    const sessionToken = autoSessionRef.current;
    autoRunningRef.current = true;
    setIsAutoRunning(true);
    runAutoQueueStep(0, sessionToken);
  };

  const handleStopAutoPa = () => {
    stopAutoSystem();
  };

  const handleManualOverrideFromAuto = () => {
    stopAutoSystem();
    setSystemMode('manual');
  };

  const handleSkipAutoStep = () => {
    if (!isAutoRunning) return;
    const q = autoQueueRef.current || [];
    if (q.length === 0) return;
    clearAutoTimers();
    stopActiveBroadcast();
    autoSessionRef.current += 1;
    const sessionToken = autoSessionRef.current;
    autoRunningRef.current = true;
    const nextIdx = (autoStepIndexRef.current + 1) % q.length;
    runAutoQueueStep(nextIdx, sessionToken);
  };

  const handleSwitchSystemMode = (nextMode) => {
    if (nextMode === systemMode) return;
    if (nextMode === 'manual') {
      stopAutoSystem();
      setSystemMode('manual');
    } else {
      stopActiveBroadcast();
      clearAutoTimers();
      autoRunningRef.current = false;
      setIsAutoRunning(false);
      setSystemMode('auto');
    }
  };

  const handleStartAnnouncement = () => {
    if (isBroadcastingActive) {
      stopActiveBroadcast();
      return;
    }

    if (isBroadcastBlocked) return;

    startBroadcastWithConfig({
      source: 'manual',
      category: selectedCategory,
      train: selectedTrain,
      coaches: committedCoaches,
      platform: selectedPlatform,
      phase: selectedPhase,
      isUrgent: isEffectiveUrgent,
      scheduledHours,
      scheduledMins,
      customHours,
      customMins,
      delayHours: delayInfo?.delayHours || 0,
      delayMinutes: delayInfo?.delayMinutes || 0,
      skippedViaStations,
      divertedAddedStations,
      coachGuidanceMode,
      spotCoach: selectedSpotCoach,
      coachPlacement,
      securityAlertId: selectedSecurityAlert,
      commercialAd: activeCommercialAd,
      langs: selectedStation.languages || ['te', 'hi', 'en'],
    });
  };

  // Sync platform page with active selectedPlatform (e.g. if PF 10 selected, jump to page 1)
  useEffect(() => {
    if (!selectedPlatform) return;
    const pfNum = parseInt(selectedPlatform.replace('PF ', ''), 10);
    if (!isNaN(pfNum)) {
      const page = Math.floor((pfNum - 1) / 8);
      setPlatformPage(Math.min(totalPlatformPages - 1, Math.max(0, page)));
    }
  }, [selectedPlatform, selectedStation, totalPlatformPages]);

  const handlePrevPlatformPage = () => {
    setPlatformPage((p) => Math.max(0, p - 1));
  };

  const handleNextPlatformPage = () => {
    setPlatformPage((p) => Math.min(totalPlatformPages - 1, p + 1));
  };

  // Hours (00-24 strictly) / Minutes (00-59 strictly), keyboard stepping, and clean 2-digit typing
  const handleCustomHoursChange = (val) => {
    stopActiveBroadcast();
    let digits = val.replace(/\D/g, '');
    if (digits.length > 2) {
      digits = customHours && val.startsWith(customHours) ? digits.slice(-1) : digits.slice(0, 1);
    }
    if (!digits) {
      setCustomHours('');
      return;
    }
    const num = parseInt(digits, 10);
    if (num > 24) {
      setCustomHours('24');
      setCustomMins('00');
      return;
    }
    setCustomHours(digits);
    if (num === 24) {
      setCustomMins('00');
    }
  };

  const handleCustomHoursBlur = () => {
    if (!customHours) {
      setCustomHours(scheduledHours || '00');
      return;
    }
    let num = parseInt(customHours, 10);
    if (isNaN(num) || num < 0) num = 0;
    if (num > 24) num = 24;
    setCustomHours(num.toString().padStart(2, '0'));
    if (num === 24) {
      setCustomMins('00');
    }
  };

  const handleCustomMinsChange = (val) => {
    stopActiveBroadcast();
    let digits = val.replace(/\D/g, '');
    if (digits.length > 2) {
      digits = customMins && val.startsWith(customMins) ? digits.slice(-1) : digits.slice(0, 1);
    }
    if (!digits) {
      setCustomMins('');
      return;
    }
    let num = parseInt(digits, 10);
    if (num > 59) {
      digits = '59';
      num = 59;
    }
    if (parseInt(customHours, 10) === 24 && num > 0) {
      setCustomHours('00');
    }
    setCustomMins(digits);
  };

  const handleCustomMinsBlur = () => {
    if (!customMins) {
      setCustomMins(scheduledMins || '00');
      return;
    }
    let num = parseInt(customMins, 10);
    if (isNaN(num) || num < 0) num = 0;
    if (num > 59) num = 59;
    if (parseInt(customHours, 10) === 24 && num > 0) {
      setCustomHours('00');
    }
    setCustomMins(num.toString().padStart(2, '0'));
  };

  const handleCustomHoursKeyDown = (e) => {
    if (e.key === ':' && customMinsRef.current) {
      e.preventDefault();
      customMinsRef.current.focus();
      customMinsRef.current.select();
      return;
    }
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    stopActiveBroadcast();
    const current = Math.min(24, Math.max(0, parseInt(customHours, 10) || 0));
    const next = e.key === 'ArrowUp' ? (current + 1) % 25 : (current + 24) % 25;
    setCustomHours(next.toString().padStart(2, '0'));
    if (next === 24) {
      setCustomMins('00');
    }
  };

  const handleCustomMinsKeyDown = (e) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    stopActiveBroadcast();
    const rawH = Math.min(24, Math.max(0, parseInt(customHours, 10) || 0));
    const curH = rawH === 24 ? 0 : rawH;
    const curM = rawH === 24 ? 0 : Math.min(59, Math.max(0, parseInt(customMins, 10) || 0));
    const total = (curH * 60 + curM + (e.key === 'ArrowUp' ? 1 : -1) + 1440) % 1440;
    setCustomHours(Math.floor(total / 60).toString().padStart(2, '0'));
    setCustomMins((total % 60).toString().padStart(2, '0'));
  };

  const isCustomModified = customHours !== scheduledHours || customMins !== scheduledMins;

  const handleResetCustomTime = () => {
    stopActiveBroadcast();
    setCustomHours(scheduledHours);
    setCustomMins(scheduledMins);
  };

  // Calculate live delay status between Scheduled Time and Custom Timing (with 24H & next-day rollover)
  const getDelayInfo = () => {
    const sh = Math.min(24, Math.max(0, parseInt(scheduledHours, 10) || 0));
    const sm = Math.min(59, Math.max(0, parseInt(scheduledMins, 10) || 0));
    const rawCh = customHours === '' ? sh : Math.min(24, Math.max(0, parseInt(customHours, 10) || 0));
    const rawCm = customMins === '' ? sm : Math.min(59, Math.max(0, parseInt(customMins, 10) || 0));
    const ch = rawCh;
    const cm = rawCh === 24 ? 0 : rawCm;

    const sTotal = sh * 60 + sm;
    const cTotal = ch * 60 + cm;
    let diff = cTotal - sTotal;
    let isNextDay = false;

    if (diff < 0) {
      diff += 1440; // Rollover past midnight (e.g. 22:00 -> 03:30 next morning = +5h 30m)
      isNextDay = true;
    }

    if (diff === 0) return { label: 'On Time', isDelay: false, delayHours: 0, delayMinutes: 0 };

    const delayHours = Math.floor(diff / 60);
    const delayMinutes = diff % 60;
    const parts = [];
    if (delayHours > 0) parts.push(`${delayHours} ${delayHours === 1 ? 'Hr' : 'Hrs'}`);
    if (delayMinutes > 0) parts.push(`${delayMinutes} Min`);
    return {
      label: `${isNextDay ? 'Next Day • ' : ''}+${parts.join(' ')} Late`,
      isDelay: true,
      delayHours,
      delayMinutes,
    };
  };
  const delayInfo = getDelayInfo();

  // Close dropdowns when clicked outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsTrainDropdownOpen(false);
      }
      if (categoryDropdownRef.current && !categoryDropdownRef.current.contains(e.target)) {
        setIsCategoryDropdownOpen(false);
      }
      if (stationDropdownRef.current && !stationDropdownRef.current.contains(e.target)) {
        setIsStationDropdownOpen(false);
      }
      if (divertedDropdownRef.current && !divertedDropdownRef.current.contains(e.target)) {
        setIsDivertedDropdownOpen(false);
      }
      if (coachPrefixRef.current && !coachPrefixRef.current.contains(e.target)) {
        setIsCoachPrefixOpen(false);
      }
      if (coachNumberRef.current && !coachNumberRef.current.contains(e.target)) {
        setIsCoachNumberOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const stationServingTrains = useMemo(
    () => RAILWAY_TRAINS.filter((t) => doesTrainServeStation(t, selectedStation)),
    [selectedStation]
  );

  const autoQueue = useMemo(
    () =>
      buildStationAutoQueue({
        station: selectedStation,
        trains: stationServingTrains,
        commercialAds: stationCommercialAds,
        securityAlerts: SECURITY_ALERTS,
        liveOverrides: liveTrainOverrides,
        customRakes: customTrainRakes,
      }),
    [selectedStation, stationServingTrains, stationCommercialAds, liveTrainOverrides, customTrainRakes]
  );

  useEffect(() => {
    autoQueueRef.current = autoQueue;
  }, [autoQueue]);

  const isConsoleControlsLocked = isBroadcastingActive || isAutoRunning;

  const filteredStations = RAILWAY_JUNCTIONS.filter(
    (s) =>
      s.name.toLowerCase().includes(stationSearchQuery.toLowerCase()) ||
      s.code.toLowerCase().includes(stationSearchQuery.toLowerCase()) ||
      s.city.toLowerCase().includes(stationSearchQuery.toLowerCase()) ||
      (s.policy && s.policy.toLowerCase().includes(stationSearchQuery.toLowerCase()))
  );

  // Filter trains strictly by the currently selected station / junction
  const junctionTrains = RAILWAY_TRAINS.filter((t) => doesTrainServeStation(t, selectedStation));
  const filteredTrains = junctionTrains.filter(
    (t) =>
      t.no.toLowerCase().includes(trainSearchQuery.toLowerCase()) ||
      t.name.toLowerCase().includes(trainSearchQuery.toLowerCase()) ||
      t.from.toLowerCase().includes(trainSearchQuery.toLowerCase()) ||
      t.to.toLowerCase().includes(trainSearchQuery.toLowerCase())
  );
  const modeData = [
    {
      id: 'rail',
      modeNum: 'Mode 1',
      title: 'Railways Transit Engine',
      purpose: 'Multi-lingual automated station P.A. broadcasts & real-time passenger mobile audio sync.',
      icon: '/rail_bullet_train.png',
      alt: 'High-Speed Rail Engine',
      specs: [
        'EN • HI • TE (3 Languages)',
        '< 85ms Synthesis Relay',
        'Platform Audio + QR Web Sync',
      ],
      btnText: 'Launch Rail Console',
    },
    {
      id: 'road',
      modeNum: 'Mode 2',
      title: 'Roadways Fleet Engine',
      purpose: 'Terminal dispatch audio, inter-city fleet announcements & passenger mobile sync.',
      icon: '/road_coach_bus.png',
      alt: 'Inter-City Fleet Coach Bus',
      specs: [
        'Multi-Bay Terminal Broadcast',
        'Dynamic Bus Route & Delay Sync',
        'In-Cabin Mobile Zero-Install Audio',
      ],
      btnText: 'Launch Road Console',
    },
    {
      id: 'air',
      modeNum: 'Mode 3',
      title: 'Airways Terminal Engine',
      purpose: 'Boarding gate chime synthesis, baggage claim sync & real-time departure announcements.',
      icon: '/air_plane_cockpit.png',
      alt: 'Aerodynamic Aircraft Engine',
      specs: [
        'Gate & Terminal Multi-Zone Audio',
        'Instant Gate Change Priority Alerts',
        'Personal Mobile Flight Sync via Web',
      ],
      btnText: 'Launch Air Console',
    },
  ];

  return (
    <div className="relative w-full h-screen bg-black text-white flex flex-col font-inter select-none overflow-hidden">
      
      {/* Minimal Floating Top Header */}
      <header className="relative z-20 w-full h-18 sm:h-20 px-6 sm:px-10 flex items-center justify-between border-b border-zinc-800/80 bg-black shrink-0">
        
        {/* Left: Overview Navigation Button */}
        <div className="flex items-center">
          <button
            type="button"
            onClick={onBackToLanding}
            className="group inline-flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-lg bg-zinc-900 hover:bg-zinc-850 active:scale-[0.98] border border-zinc-800 text-zinc-300 hover:text-white text-xs sm:text-[13px] font-medium transition-colors cursor-pointer select-none"
            aria-label="Back to Overview"
          >
            <svg 
              className="w-3.5 h-3.5 text-zinc-400 group-hover:text-white group-hover:-translate-x-0.5 transition-transform" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2.2" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <line x1="19" y1="12" x2="5" y2="12" />
              <polyline points="12 19 5 12 12 5" />
            </svg>
            <span>Overview</span>
          </button>
        </div>

        {/* Right: EchoTransit Logo with sharp "CLOUD" text */}
        <div className="flex items-center">
          <button 
            type="button"
            onClick={onBackToLanding}
            className="group flex items-center select-none cursor-pointer focus:outline-none hover:opacity-95 transition-opacity"
            aria-label="Back to EchoTransit Landing Page"
          >
            <div className="relative inline-flex items-start">
              <img 
                src="/logo.png" 
                alt="EchoTransit Logo" 
                className="h-9 sm:h-10 w-auto object-contain brightness-0 invert block"
              />
              <span className="self-start mt-0.5 sm:mt-1 ml-2 text-[10px] sm:text-[11px] font-extrabold tracking-[0.24em] uppercase font-sans text-white select-none antialiased leading-none">
                CLOUD
              </span>
            </div>
          </button>
        </div>

      </header>

      {/* Main Content Area */}
      <main className={`relative z-10 flex-1 w-full flex flex-col items-center ${activeMode === 'rail' ? 'justify-start pt-4 sm:pt-5 pb-16 sm:pb-24' : 'justify-start md:justify-center py-6 sm:py-8 pb-16 sm:pb-24'} px-4 sm:px-8 md:px-10 overflow-y-auto`}>
        
        {/* Dedicated Rail Console View (/console/rail) */}
        {activeMode === 'rail' ? (
          <div className="w-full max-w-[1380px] flex flex-col gap-4 sm:gap-5">
            
            {/* Railway Station Red Dot-Matrix LED Date (Left End) & Time (Right End) Boards */}
            <RailwayLedClock />

            <div className="w-full bg-black border border-zinc-800 rounded-xl p-6 sm:p-8 flex flex-col">
            
            {/* Top Header: Station Name (Left) & System Mode + Priority + Category Controls (Right) */}
            <div className="relative z-50 w-full py-1 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              
              {/* Station / Junction Selector Dropdown */}
              <div className={`relative z-50 transition-opacity ${isConsoleControlsLocked ? 'pointer-events-none opacity-60' : ''}`} ref={stationDropdownRef}>
                <button
                  type="button"
                  onClick={() => {
                    const next = !isStationDropdownOpen;
                    setIsStationDropdownOpen(next);
                    if (next) {
                      setIsCategoryDropdownOpen(false);
                      setIsTrainDropdownOpen(false);
                      setIsDivertedDropdownOpen(false);
                    }
                  }}
                  className="group flex items-center gap-2.5 text-left focus:outline-none cursor-pointer select-none"
                  aria-label="Switch Station / Junction"
                  title="Click to switch Station Junction"
                >
                  <h1 className="text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-white font-sans group-hover:text-zinc-200 transition-colors">
                    {selectedStation.name} ({selectedStation.code})
                  </h1>
                  
                  {/* Clean Switch Icon */}
                  <svg 
                    className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-400 group-hover:text-white transition-colors shrink-0" 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  >
                    <path d="m16 3 4 4-4 4" />
                    <path d="M20 7H4" />
                    <path d="m8 21-4-4 4-4" />
                    <path d="M4 17h16" />
                  </svg>
                </button>

                {/* Dropdown Menu for Junctions */}
                {isStationDropdownOpen && (
                  <div className="absolute left-0 top-[calc(100%+8px)] w-80 sm:w-96 rounded-lg bg-zinc-950 border border-white/25 shadow-[0_16px_40px_rgba(0,0,0,0.95)] z-50 overflow-hidden font-sans py-1">
                    <div className="p-2 border-b border-white/10 bg-zinc-950">
                      <input
                        type="text"
                        placeholder="Search junction / station name or code..."
                        value={stationSearchQuery}
                        onChange={(e) => setStationSearchQuery(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-black border border-white/25 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/60 font-normal"
                        autoFocus
                      />
                    </div>
                    <div className="max-h-64 overflow-y-auto divide-y divide-zinc-900 bg-zinc-950">
                      {filteredStations.length > 0 ? (
                        filteredStations.map((stn) => {
                          const isSelected = selectedStation.id === stn.id;
                          return (
                            <button
                              key={stn.id}
                              type="button"
                              onClick={() => handleSelectStation(stn)}
                              className={`w-full p-3 text-left flex items-center justify-between transition-colors cursor-pointer ${
                                isSelected ? 'bg-zinc-900 text-white' : 'bg-zinc-950 hover:bg-zinc-900 text-zinc-300 hover:text-white'
                              }`}
                            >
                              <div>
                                <div className="text-xs sm:text-[13px] font-medium text-white font-sans">
                                  {stn.name} <span className="text-zinc-400 font-normal font-sans">({stn.code})</span>
                                </div>
                                <div className="text-[11px] text-zinc-500 mt-0.5 font-sans">
                                  {stn.city} • Zone: {stn.zone}
                                </div>
                              </div>
                              <span className={`text-[11px] font-sans font-medium px-2 py-0.5 rounded border shrink-0 ${
                                isSelected ? 'bg-white text-black border-white font-semibold' : 'bg-transparent text-zinc-300 border-white/20'
                              }`}>
                                {stn.platforms} PFs
                              </span>
                            </button>
                          );
                        })
                      ) : (
                        <div className="p-4 text-center text-xs text-zinc-500 font-normal">
                          No junction found matching "{stationSearchQuery}"
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Controls: System Mode (Manual | Auto) + Announcement Type Selector */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
                {/* Master System Operation Mode: Manual Controller vs Auto Station IPIS (Always Interactive) */}
                <div
                  className="h-10 sm:h-11 p-1 rounded-lg bg-black border border-white/25 inline-flex items-center gap-1 select-none"
                  role="group"
                  aria-label="System Operation Mode"
                  title="Switch between Manual Controller Mode and Automated IPIS Station Schedule"
                >
                  <span className="hidden sm:inline-block text-[10px] font-semibold uppercase tracking-wider text-zinc-500 pl-2 pr-1">
                    Mode
                  </span>
                  <button
                    type="button"
                    onClick={() => handleSwitchSystemMode('manual')}
                    className={`h-full px-3.5 rounded-md text-xs font-sans transition-colors cursor-pointer flex items-center gap-1.5 ${
                      systemMode === 'manual'
                        ? 'bg-white text-black font-semibold'
                        : 'bg-transparent text-zinc-400 hover:text-white font-normal'
                    }`}
                  >
                    <span>Manual</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSwitchSystemMode('auto')}
                    className={`h-full px-3.5 rounded-md text-xs font-sans transition-colors cursor-pointer flex items-center gap-1.5 ${
                      systemMode === 'auto'
                        ? 'bg-white text-black font-semibold'
                        : 'bg-transparent text-zinc-400 hover:text-white font-normal'
                    }`}
                  >
                    <span>Auto</span>
                  </button>
                </div>

                {/* Announcement Type Selector Dropdown */}
                <div className={`relative z-50 transition-opacity ${isConsoleControlsLocked ? 'pointer-events-none opacity-60' : ''}`} ref={categoryDropdownRef}>
                <button
                  type="button"
                  onClick={() => {
                    const next = !isCategoryDropdownOpen;
                    setIsCategoryDropdownOpen(next);
                    if (next) {
                      setIsStationDropdownOpen(false);
                      setIsTrainDropdownOpen(false);
                      setIsDivertedDropdownOpen(false);
                    }
                  }}
                  className="h-10 sm:h-11 px-3.5 rounded-lg bg-transparent border border-white/25 hover:border-white/50 text-xs sm:text-[13px] font-sans text-white flex items-center gap-2.5 transition-colors cursor-pointer select-none"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                  <span className="font-medium text-white">
                    {ANNOUNCEMENT_CATEGORIES.find((c) => c.id === selectedCategory)?.label}
                  </span>
                  <svg 
                    className={`w-3.5 h-3.5 text-zinc-400 shrink-0 transition-transform duration-200 ${isCategoryDropdownOpen ? 'rotate-180 text-white' : ''}`} 
                    viewBox="0 0 24 24" 
                    fill="none" 
                    stroke="currentColor" 
                    strokeWidth="2" 
                    strokeLinecap="round" 
                    strokeLinejoin="round"
                  >
                    <polyline points="6 9 12 15 18 9" />
                  </svg>
                </button>

                {/* Dropdown Menu */}
                {isCategoryDropdownOpen && (
                  <div className="absolute right-0 top-[calc(100%+6px)] w-76 sm:w-80 rounded-lg bg-zinc-950 border border-white/25 shadow-[0_16px_40px_rgba(0,0,0,0.95)] z-50 overflow-hidden font-sans py-1">
                    {ANNOUNCEMENT_CATEGORIES.map((cat) => {
                      const isSelected = selectedCategory === cat.id;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            if (railwayPlayerRef.current) {
                              railwayPlayerRef.current.stop();
                            }
                            setIsBroadcastingActive(false);
                            setBroadcastProgress({ activeLang: null, langProgress: {} });
                            setSelectedCategory(cat.id);
                            setIsEditingRake(false);
                            setIsAddCoachOpen(false);
                            setEditingCoachIndex(null);
                            setCommercialSearchQuery('');
                            setIsCategoryDropdownOpen(false);
                          }}
                          className={`w-full px-3.5 py-3 text-left flex items-start gap-2.5 transition-colors cursor-pointer ${
                            isSelected ? 'bg-zinc-900 text-white' : 'bg-zinc-950 hover:bg-zinc-900 text-zinc-400 hover:text-white'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${isSelected ? 'bg-white' : 'bg-transparent border border-zinc-600'}`} />
                          <div>
                            <div className="text-xs sm:text-[13px] font-medium text-white">{cat.label}</div>
                            <div className="text-[11px] text-zinc-500 mt-0.5 leading-snug">{cat.desc}</div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
                </div>
              </div>
            </div>

            {/* Hairline Divider Line */}
            <div className="w-full h-px bg-zinc-800/80 my-5" />

            {/* Live Auto IPIS Schedule Bar (Shown Clearly When System Mode Is Auto) */}
            {systemMode === 'auto' && (() => {
              const curIdx = autoStepIndex % Math.max(1, autoQueue.length);
              const curStep = autoQueue[curIdx];
              const nxtStep = autoQueue[(curIdx + 1) % Math.max(1, autoQueue.length)];
              return (
                <div className="w-full mb-5 px-4 py-2.5 rounded-lg border border-white/15 bg-zinc-950/75 flex flex-wrap items-center justify-between gap-3 select-none font-sans">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-white shrink-0">
                      {isAutoRunning ? 'Auto IPIS Live' : 'Auto IPIS Queue'}
                    </span>
                    <span className="text-zinc-600 hidden sm:inline">•</span>
                    <span className="text-xs text-zinc-300 truncate">
                      {isAutoRunning
                        ? autoCooldownSec > 0
                          ? `Next in ${autoCooldownSec}s → ${nxtStep?.shortLabel || ''}`
                          : `Step ${curIdx + 1}/${autoQueue.length}: ${curStep?.shortLabel || ''}`
                        : `${autoQueue.length} automated slots ready (${autoQueue[0]?.shortLabel || ''})`}
                    </span>
                  </div>

                  {isAutoRunning && autoQueue.length > 1 && (
                    <button
                      type="button"
                      onClick={handleSkipAutoStep}
                      className="px-3 py-1 rounded-md border border-white/20 hover:border-white/50 text-[11px] font-medium text-zinc-200 hover:text-white transition-colors cursor-pointer shrink-0"
                    >
                      Skip Next →
                    </button>
                  )}
                </div>
              );
            })()}

            {/* Controls Section: 2-Column Input Grid (Wider Columns) */}
            <div className={`w-full grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-6 sm:gap-y-7 items-start transition-opacity ${
              isConsoleControlsLocked ? 'pointer-events-none opacity-60' : ''
            }`}>
              
              {selectedCategory === 'commercial' ? (
                <div className="col-span-1 lg:col-span-2 w-full">
                  <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3 select-none font-sans">
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">
                        Commercial Ad Inventory
                      </label>
                      <span className="text-[11px] font-sans font-medium text-zinc-500">
                        • {stationCommercialAds.length} {stationCommercialAds.length === 1 ? 'Slot' : 'Slots'} for {selectedStation.code}
                      </span>
                    </div>

                    {stationCommercialAds.length > 0 && (
                      <input
                        type="text"
                        placeholder="Search brand, sponsor or language..."
                        value={commercialSearchQuery}
                        onChange={(e) => setCommercialSearchQuery(e.target.value)}
                        className="h-8 w-full sm:w-64 px-3 rounded-lg bg-transparent border border-white/20 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/50 font-sans"
                      />
                    )}
                  </div>

                  {filteredCommercialAds.length > 0 ? (
                    <div className="max-h-[250px] overflow-y-auto pr-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 w-full">
                      {filteredCommercialAds.map((ad) => {
                        const isSelected = activeCommercialAd?.id === ad.id;
                        return (
                          <button
                            key={ad.id}
                            type="button"
                            onClick={() => {
                              stopActiveBroadcast();
                              setSelectedCommercialId(ad.id);
                              setCommercialPlaybackTime({ current: 0, total: ad.durationSec || 17 });
                            }}
                            className={`px-4 py-3.5 rounded-lg border text-left transition-colors cursor-pointer select-none flex items-start gap-3 bg-transparent ${
                              isSelected
                                ? 'border-white'
                                : 'border-white/20 hover:border-white/45'
                            }`}
                          >
                            <span
                              className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                                isSelected
                                  ? 'border-white bg-white text-black'
                                  : 'border-zinc-600 bg-transparent'
                              }`}
                            >
                              {isSelected && (
                                <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="20 6 9 17 4 12" />
                                </svg>
                              )}
                            </span>

                            <div className="min-w-0 flex-1">
                              <div className={`text-xs sm:text-[13px] font-sans leading-snug transition-colors ${
                                isSelected ? 'text-white font-semibold' : 'text-zinc-200 font-medium'
                              }`}>
                                {ad.title}
                              </div>
                              <div className="flex items-center justify-between gap-2 mt-1">
                                <span className={`text-[11px] font-sans truncate ${
                                  isSelected ? 'text-zinc-300' : 'text-zinc-500'
                                }`}>
                                  {ad.sponsor} • {ad.langLabel}
                                </span>
                                <span className="text-[11px] font-sans font-medium text-zinc-400 shrink-0">
                                  {ad.durationLabel}
                                </span>
                              </div>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="w-full rounded-lg border border-white/15 px-4 py-6 text-center text-xs text-zinc-400 font-sans">
                      {stationCommercialAds.length === 0
                        ? `No regional commercial ad slots loaded for ${selectedStation.name} (${selectedStation.languages.map((l) => l.toUpperCase()).join(' / ')}) yet.`
                        : `No commercial ad matching "${commercialSearchQuery}".`}
                    </div>
                  )}
                </div>
              ) : selectedCategory === 'security' ? (
                <div className="col-span-1 lg:col-span-2 w-full">
                  <div className="h-6 flex items-center justify-between mb-2.5 select-none font-sans">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">
                      RPF / GRP Safety Alert Protocol (6 One-Click Broadcasts)
                    </label>
                    <span className="text-[11px] font-sans font-medium text-zinc-500">
                      Station-Wide Public Safety Advisory
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 w-full">
                    {SECURITY_ALERTS.map((alertItem) => {
                      const isSelected = selectedSecurityAlert === alertItem.id;

                      return (
                        <button
                          key={alertItem.id}
                          type="button"
                          onClick={() => {
                            stopActiveBroadcast();
                            setSelectedSecurityAlert(alertItem.id);
                          }}
                          className={`px-4 py-3.5 rounded-lg border text-left transition-colors cursor-pointer select-none flex items-start gap-3 bg-transparent ${
                            isSelected
                              ? 'border-white'
                              : 'border-white/20 hover:border-white/45'
                          }`}
                        >
                          <span
                            className={`mt-0.5 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                              isSelected
                                ? 'border-white bg-white text-black'
                                : 'border-zinc-600 bg-transparent'
                            }`}
                          >
                            {isSelected && (
                              <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            )}
                          </span>

                          <div className="min-w-0 flex-1">
                            <div className={`text-xs sm:text-[13px] font-sans leading-snug transition-colors ${
                              isSelected ? 'text-white font-semibold' : 'text-zinc-200 font-medium'
                            }`}>
                              {alertItem.title}
                            </div>
                            <div className={`text-[11px] font-sans mt-0.5 leading-snug transition-colors ${
                              isSelected ? 'text-zinc-300' : 'text-zinc-500'
                            }`}>
                              {alertItem.subtitle}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
              <>
              {/* Row 1 - Column 1: Train Selection Input */}
              <div className="relative z-30 w-full" ref={dropdownRef}>
                <div className="h-6 flex items-center justify-between mb-2 select-none font-sans">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">
                    Select Train
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => setIsTrainDropdownOpen(!isTrainDropdownOpen)}
                  className="w-full h-11 px-3.5 rounded-lg bg-transparent border border-white/25 hover:border-white/50 text-left flex items-center justify-between text-xs sm:text-[13px] font-sans transition-colors cursor-pointer select-none"
                >
                  <div className="flex items-center gap-2.5 truncate min-w-0">
                    <svg className="w-4 h-4 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="4" y="3" width="16" height="15" rx="2" />
                      <line x1="4" y1="11" x2="20" y2="11" />
                      <line x1="8" y1="15" x2="8.01" y2="15" strokeWidth="2.5" />
                      <line x1="16" y1="15" x2="16.01" y2="15" strokeWidth="2.5" />
                      <path d="m8 18-2 3" />
                      <path d="m16 18 2 3" />
                    </svg>
                    {selectedTrain ? (
                      <span className="text-white font-normal truncate">
                        <span className="font-medium text-zinc-300">{selectedTrain.no}</span> — {selectedTrain.name}
                      </span>
                    ) : (
                      <span className="text-zinc-500 font-normal">Search Train Number or Name...</span>
                    )}
                  </div>

                  {selectedTrain && (
                    <div className="flex items-center gap-1.5 text-xs font-sans text-zinc-400 shrink-0 ml-3">
                      <span className="text-zinc-300 font-normal hidden sm:inline">{selectedTrain.from}</span>
                      <span className="text-zinc-300 font-normal sm:hidden">{selectedTrain.from.split(' ')[0]}</span>
                      <span className="text-zinc-500 text-[11px] px-0.5">→</span>
                      <span className="text-zinc-300 font-normal hidden sm:inline">{selectedTrain.to}</span>
                      <span className="text-zinc-300 font-normal sm:hidden">{selectedTrain.to.split(' ')[0]}</span>
                    </div>
                  )}
                </button>

                {/* Dropdown Menu (Full Width of Column) */}
                {isTrainDropdownOpen && (
                  <div className="absolute left-0 top-[calc(100%+6px)] w-full rounded-lg bg-black border border-white/20 shadow-2xl z-30 overflow-hidden font-sans">
                    <div className="p-2 border-b border-white/10">
                      <input
                        type="text"
                        placeholder={`Search trains serving ${selectedStation.code}...`}
                        value={trainSearchQuery}
                        onChange={(e) => setTrainSearchQuery(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-transparent border border-white/25 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/60 font-normal"
                        autoFocus
                      />
                    </div>
                    <div className="max-h-60 overflow-y-auto divide-y divide-zinc-900">
                      {filteredTrains.length > 0 ? (
                        filteredTrains.map((train) => {
                          const isSelected = selectedTrain?.no === train.no;
                          return (
                            <button
                              key={train.no}
                              type="button"
                              onClick={() => handleSelectTrain(train)}
                              className={`w-full p-3 text-left hover:bg-zinc-900/60 flex items-center justify-between transition-colors cursor-pointer ${
                                isSelected ? 'bg-zinc-900/80 text-white' : ''
                              }`}
                            >
                              <div>
                                <div className="text-xs sm:text-[13px] font-normal text-white tracking-tight flex items-center gap-2">
                                  <span><span className="font-medium text-zinc-300">{train.no}</span> • {train.name}</span>
                                </div>
                                <div className="text-[11px] text-zinc-400 mt-0.5 font-normal">
                                  {train.from} → {train.to}
                                </div>
                              </div>
                              <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${
                                isSelected ? 'bg-white text-black border-white font-semibold' : 'bg-transparent border-white/20 text-zinc-300'
                              }`}>
                                {train.type}
                              </span>
                            </button>
                          );
                        })
                      ) : (
                        <div className="p-4 text-center text-xs text-zinc-500 font-normal">
                          No train serving {selectedStation.name} found matching "{trainSearchQuery}"
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Row 1 - Column 2: Operational Phase OR Coach Guidance Format */}
              {selectedCategory === 'coach' ? (
                <div className="w-full">
                  <div className="h-6 flex items-center justify-between mb-2 select-none font-sans">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">
                      Coach Guidance Format
                    </label>
                    <span className="text-[11px] text-zinc-500 font-normal font-sans">
                      {coachGuidanceMode === 'front_rear' ? 'Single Coach Position' : 'Engine → Guard'}
                    </span>
                  </div>
                  <div className="w-full h-11 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        stopActiveBroadcast();
                        setCoachGuidanceMode('full_rake');
                      }}
                      className={`h-11 px-3 rounded-lg text-xs font-sans whitespace-nowrap transition-colors cursor-pointer select-none flex items-center justify-center ${
                        coachGuidanceMode === 'full_rake'
                          ? 'bg-white text-black font-semibold border border-white shadow-sm'
                          : 'bg-transparent border border-white/25 text-zinc-300 hover:text-white hover:border-white/50 font-normal'
                      }`}
                    >
                      Engine → Guard (Full Rake)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        stopActiveBroadcast();
                        setCoachGuidanceMode('front_rear');
                      }}
                      className={`h-11 px-3 rounded-lg text-xs font-sans whitespace-nowrap transition-colors cursor-pointer select-none flex items-center justify-center ${
                        coachGuidanceMode === 'front_rear'
                          ? 'bg-white text-black font-semibold border border-white shadow-sm'
                          : 'bg-transparent border border-white/25 text-zinc-300 hover:text-white hover:border-white/50 font-normal'
                      }`}
                    >
                      Spot Coach (Front / Rear)
                    </button>
                  </div>
                </div>
              ) : (
              <div className="w-full">
                <div className="h-6 flex items-center justify-between mb-2 select-none font-sans">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">
                    Operational Phase
                  </label>

                  {/* Navigation Controls (< >) */}
                  <div className="flex items-center gap-1.5 font-sans">
                    <span className="text-[11px] text-zinc-500 font-medium mr-1 select-none font-sans">
                      {phasePage + 1} / 2
                    </span>
                    <button
                      type="button"
                      onClick={() => setPhasePage(0)}
                      disabled={phasePage === 0}
                      className={`w-6 h-6 rounded flex items-center justify-center transition-colors select-none ${
                        phasePage === 0
                          ? 'opacity-25 cursor-not-allowed border border-white/10 text-zinc-600'
                          : 'bg-transparent border border-white/25 hover:border-white/50 text-zinc-300 hover:text-white cursor-pointer'
                      }`}
                      aria-label="Previous operational phases"
                      title="Row 1 (5 Phases)"
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="15 18 9 12 15 6" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPhasePage(1)}
                      disabled={phasePage === 1}
                      className={`w-6 h-6 rounded flex items-center justify-center transition-colors select-none ${
                        phasePage === 1
                          ? 'opacity-25 cursor-not-allowed border border-white/10 text-zinc-600'
                          : 'bg-transparent border border-white/25 hover:border-white/50 text-zinc-300 hover:text-white cursor-pointer'
                      }`}
                      aria-label="Next operational phases"
                      title="Row 2 (4 Phases)"
                    >
                      <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    </button>
                  </div>
                </div>

                {/* Sliding Frame: Exact h-11, Smooth Vertical Slide & Mouse Wheel */}
                <div 
                  className="w-full h-11 overflow-hidden"
                  onWheel={(e) => {
                    if (e.deltaY > 10 || e.deltaX > 10) {
                      setPhasePage(1);
                    } else if (e.deltaY < -10 || e.deltaX < -10) {
                      setPhasePage(0);
                    }
                  }}
                >
                  <div 
                    className="w-full transition-transform duration-300 ease-out flex flex-col"
                    style={{ transform: `translateY(-${phasePage * 50}%)` }}
                  >
                    {/* Row 1: Approaching | Arrival | Halting | Departure | Terminated (5 items) */}
                    <div className="w-full h-11 shrink-0 grid grid-cols-5 gap-1.5 sm:gap-2">
                      {LIVE_MOVEMENT_PHASES.map((phase) => {
                        const isSelected = selectedPhase === phase.id;

                        return (
                          <button
                            key={phase.id}
                            type="button"
                            title={phase.full}
                            onClick={() => handleSelectPhase(phase.id)}
                            className={`h-11 w-full px-1 sm:px-2 rounded-lg text-[11px] sm:text-xs font-sans whitespace-nowrap transition-colors cursor-pointer select-none flex items-center justify-center ${
                              isSelected
                                ? 'bg-white text-black font-semibold border border-white shadow-sm'
                                : 'bg-transparent border border-white/25 text-zinc-300 hover:text-white hover:border-white/50 font-normal'
                            }`}
                          >
                            {phase.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Row 2: Delayed | Platform Change | Diverted | Cancelled (4 items) */}
                    <div className="w-full h-11 shrink-0 grid grid-cols-4 gap-1.5 sm:gap-2">
                      {ALERTS_EXCEPTIONS_PHASES.map((phase) => {
                        const isSelected = selectedPhase === phase.id;

                        return (
                          <button
                            key={phase.id}
                            type="button"
                            title={phase.full}
                            onClick={() => handleSelectPhase(phase.id)}
                            className={`h-11 w-full px-1.5 sm:px-2.5 rounded-lg text-[11px] sm:text-xs font-sans whitespace-nowrap transition-colors cursor-pointer select-none flex items-center justify-center ${
                              isSelected
                                ? 'bg-white text-black font-semibold border border-white shadow-sm'
                                : 'bg-transparent border border-white/25 text-zinc-300 hover:text-white hover:border-white/50 font-normal'
                            }`}
                          >
                            {phase.id === 'platform_change' ? (
                              <>
                                <span className="hidden sm:inline">Platform Change</span>
                                <span className="sm:hidden">PF Change</span>
                              </>
                            ) : phase.id === 'delayed' ? (
                              <>
                                <span className="hidden sm:inline">Delayed / On Time</span>
                                <span className="sm:hidden">Delay/OnTime</span>
                              </>
                            ) : (
                              phase.label
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
              )}

              {/* Row 2 - Column 1: Broadcast Languages (Swapped to Left Half beside Timing & Schedule) */}
              <div className="w-full">
                <div className="h-6 flex items-center justify-between mb-2 select-none font-sans">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">
                    Broadcast Languages
                  </label>
                  <span className="text-[11px] text-zinc-300 font-medium font-sans">
                    {selectedStation.policy}
                  </span>
                </div>

                {/* Automatic Language Flow Pills (Non-selectable, Automatic Display) */}
                <div className={`grid ${
                  (selectedStation.languages?.length || 3) === 2 
                    ? 'grid-cols-2' 
                    : (selectedStation.languages?.length || 3) === 4 
                    ? 'grid-cols-4' 
                    : 'grid-cols-3'
                } gap-1.5 sm:gap-2 w-full select-none`}>
                  {(selectedStation.languages || ['te', 'hi', 'en']).map((langId) => {
                    const lang = LANGUAGE_CONFIG[langId];
                    if (!lang) return null;

                    return (
                      <div
                        key={lang.id}
                        className="h-11 w-full px-2 rounded-lg text-xs font-sans whitespace-nowrap bg-white text-black font-semibold border border-white shadow-sm flex items-center justify-center cursor-default select-none"
                      >
                        {lang.label}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Row 2 - Column 2: Timing & Schedule */}
              <div className="w-full">
                <div className="h-6 flex items-center justify-between mb-2 select-none font-sans">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">
                    Timing &amp; Schedule <span className="text-zinc-500 font-normal text-[11px] ml-1 tracking-normal font-sans">(24-HR IST)</span>
                  </label>
                  {delayInfo && (
                    <span className={`text-[11px] font-sans font-medium px-2 py-0.5 rounded border transition-colors ${
                      delayInfo.isDelay
                        ? 'text-white border-white/40 bg-zinc-900'
                        : 'text-zinc-400 border-white/20 bg-transparent'
                    }`}>
                      {delayInfo.label}
                    </span>
                  )}
                </div>

                {/* When Delayed: Show Dual Inputs (STA Timetable + Custom ETA Input) */}
                {selectedPhase === 'delayed' ? (
                  <div className="grid grid-cols-2 gap-3 w-full animate-fadeIn">
                    {/* Box 1: Scheduled Arrival Time (STA - Read-only Fixed Timetable) */}
                    <div className="h-11 px-3.5 rounded-lg bg-transparent border border-white/25 hover:border-white/40 transition-colors flex items-center justify-between select-none">
                      <div className="flex items-center gap-2">
                        <svg className="w-3.5 h-3.5 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">STA</span>
                        <span className="text-[11px] text-zinc-500 font-sans">(Scheduled)</span>
                      </div>
                      <div className="flex items-center text-xs sm:text-[13px] font-sans font-medium text-zinc-300">
                        <span>{scheduledHours}</span>
                        <span className="text-zinc-500 font-semibold text-xs px-1.5">:</span>
                        <span>{scheduledMins}</span>
                      </div>
                    </div>

                    {/* Box 2: Custom Expected Time (ETA) - ONLY Shown in Delayed Phase */}
                    <div className="h-11 px-3.5 rounded-lg bg-transparent border border-white/25 hover:border-white/50 focus-within:border-white/80 transition-colors flex items-center justify-between">
                      <div className="flex items-center gap-2 select-none">
                        <svg className="w-3.5 h-3.5 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 20h9" />
                          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                        </svg>
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">ETA</span>
                        <span className="text-[11px] text-zinc-500 font-sans hidden sm:inline">Custom</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="flex items-center">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={customHours}
                            onFocus={(e) => e.target.select()}
                            onMouseUp={(e) => {
                              if (e.currentTarget.selectionStart === e.currentTarget.selectionEnd) {
                                e.currentTarget.select();
                              }
                            }}
                            onChange={(e) => handleCustomHoursChange(e.target.value)}
                            onKeyDown={handleCustomHoursKeyDown}
                            onBlur={handleCustomHoursBlur}
                            placeholder="00"
                            className="w-8 h-7 text-center rounded bg-transparent hover:bg-white/5 focus:bg-white/10 border border-white/20 focus:border-white text-xs sm:text-[13px] font-sans font-medium text-white focus:outline-none transition-colors"
                            title="Custom Hours (00-24)"
                          />
                          <span className="text-zinc-400 font-semibold text-xs px-2 select-none">:</span>
                          <input
                            ref={customMinsRef}
                            type="text"
                            inputMode="numeric"
                            value={customMins}
                            onFocus={(e) => e.target.select()}
                            onMouseUp={(e) => {
                              if (e.currentTarget.selectionStart === e.currentTarget.selectionEnd) {
                                e.currentTarget.select();
                              }
                            }}
                            onChange={(e) => handleCustomMinsChange(e.target.value)}
                            onKeyDown={handleCustomMinsKeyDown}
                            onBlur={handleCustomMinsBlur}
                            placeholder="00"
                            className="w-8 h-7 text-center rounded bg-transparent hover:bg-white/5 focus:bg-white/10 border border-white/20 focus:border-white text-xs sm:text-[13px] font-sans font-medium text-white focus:outline-none transition-colors"
                            title="Custom Minutes (00-59)"
                          />
                        </div>
                        {isCustomModified && (
                          <button
                            type="button"
                            onClick={handleResetCustomTime}
                            className="w-6 h-6 rounded flex items-center justify-center text-[11px] text-zinc-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer select-none"
                            title="Reset to Scheduled Time"
                          >
                            ↺
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  /* When NOT Delayed: Full-Width Scheduled Time (STA) Only */
                  <div className="h-11 w-full px-3.5 rounded-lg bg-transparent border border-white/25 hover:border-white/40 transition-colors flex items-center justify-between select-none animate-fadeIn">
                    <div className="flex items-center gap-2.5">
                      <svg className="w-3.5 h-3.5 text-zinc-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10" />
                        <polyline points="12 6 12 12 16 14" />
                      </svg>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">STA</span>
                      <span className="text-xs text-zinc-500 font-sans">(Scheduled Time of Arrival)</span>
                    </div>
                    <div className="flex items-center text-xs sm:text-[13px] font-sans font-medium text-white tracking-wide">
                      <span>{scheduledHours}</span>
                      <span className="text-zinc-500 font-semibold text-xs px-1.5">:</span>
                      <span>{scheduledMins}</span>
                    </div>
                  </div>
                )}
              </div>
              {/* Row 3: Assigned Platform (Full Width — Swapped cleanly below Languages & Timing) */}
              <div className="col-span-1 lg:col-span-2 w-full">
                <div className="h-6 flex items-center justify-between mb-2 select-none font-sans">
                  <div className="flex items-center gap-2">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">
                      Assigned Platform
                    </label>
                    {isPlatformChangeActive && (
                      <span className={`text-[10px] font-sans font-medium px-2 py-0.5 rounded border ${
                        isPlatformChangePending
                          ? 'text-amber-300 border-amber-400/40 bg-amber-500/10'
                          : 'text-white border-white/40 bg-zinc-900'
                      }`}>
                        {isPlatformChangePending ? `Change from ${assignedPlatform}` : `${assignedPlatform} → ${selectedPlatform}`}
                      </span>
                    )}
                  </div>

                  {/* Navigation Controls (< >) - Only shown if more than 1 page (> 8 platforms) */}
                  {totalPlatformPages > 1 && (
                    <div className="flex items-center gap-1.5 font-sans">
                      <span className="text-[11px] text-zinc-500 font-medium mr-1 select-none font-sans">
                        {platformPage + 1} / {totalPlatformPages}
                      </span>
                      <button
                        type="button"
                        onClick={handlePrevPlatformPage}
                        disabled={platformPage === 0}
                        className={`w-6 h-6 rounded flex items-center justify-center transition-colors select-none ${
                          platformPage === 0
                            ? 'opacity-25 cursor-not-allowed border border-white/10 text-zinc-600'
                            : 'bg-transparent border border-white/25 hover:border-white/50 text-zinc-300 hover:text-white cursor-pointer'
                        }`}
                        aria-label="Previous 8 platforms"
                        title="Previous platforms"
                      >
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="15 18 9 12 15 6" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        onClick={handleNextPlatformPage}
                        disabled={platformPage >= totalPlatformPages - 1}
                        className={`w-6 h-6 rounded flex items-center justify-center transition-colors select-none ${
                          platformPage >= totalPlatformPages - 1
                            ? 'opacity-25 cursor-not-allowed border border-white/10 text-zinc-600'
                            : 'bg-transparent border border-white/25 hover:border-white/50 text-zinc-300 hover:text-white cursor-pointer'
                        }`}
                        aria-label="Next 8 platforms"
                        title="Next platforms"
                      >
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="9 18 15 12 9 6" />
                        </svg>
                      </button>
                    </div>
                  )}
                </div>

                {/* Sliding Window of Exact 8 Platforms per View (Full Width) */}
                <div 
                  className="w-full overflow-hidden"
                  onWheel={(e) => {
                    if (totalPlatformPages > 1) {
                      if (e.deltaY > 15 || e.deltaX > 15) {
                        setPlatformPage((p) => Math.min(totalPlatformPages - 1, p + 1));
                      } else if (e.deltaY < -15 || e.deltaX < -15) {
                        setPlatformPage((p) => Math.max(0, p - 1));
                      }
                    }
                  }}
                >
                  <div 
                    className="flex w-full transition-transform duration-300 ease-out"
                    style={{ transform: `translateX(-${platformPage * 100}%)` }}
                  >
                    {Array.from({ length: totalPlatformPages }, (_, pageIdx) => (
                      <div key={pageIdx} className="w-full shrink-0 grid grid-cols-8 gap-1.5 sm:gap-2">
                        {currentPlatforms.slice(pageIdx * 8, pageIdx * 8 + 8).map((pf) => {
                          const isSelected = selectedPlatform === pf;
                          const isOriginalPfInChange = isPlatformChangeActive && pf === assignedPlatform;

                          return (
                            <button
                              key={pf}
                              type="button"
                              disabled={isPlatformChangeActive && isOriginalPfInChange}
                              onClick={() => {
                                if (!isPlatformSelectable || isOriginalPfInChange) return;
                                stopActiveBroadcast();
                                setSelectedPlatform(pf);
                              }}
                              className={`h-11 w-full rounded-lg text-xs font-sans whitespace-nowrap transition-colors select-none flex items-center justify-center ${
                                isSelected
                                  ? isPlatformChangePending
                                    ? 'bg-transparent border border-dashed border-amber-400/70 text-amber-300 font-semibold cursor-default'
                                    : 'bg-white text-black font-semibold border border-white shadow-sm'
                                  : isOriginalPfInChange
                                  ? 'bg-transparent border border-white/10 text-zinc-600 font-normal cursor-not-allowed'
                                  : isPlatformSelectable
                                  ? 'bg-transparent border border-white/25 text-zinc-300 hover:text-white hover:border-white/50 font-normal cursor-pointer'
                                  : 'bg-transparent border border-white/20 text-zinc-400 font-normal cursor-default'
                              }`}
                            >
                              {pf}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              </>
              )}

              {/* Row 3 Fallback for Security / Commercial (keeps Broadcast Languages visible when Train Movement/Coach rows aren't rendered) */}
              {(selectedCategory === 'security' || selectedCategory === 'commercial') && (
              <div className="col-span-1 lg:col-span-2 w-full">
                <div className="h-6 flex items-center justify-between mb-2 select-none font-sans">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">
                    Broadcast Languages
                  </label>
                  <span className="text-[11px] text-zinc-300 font-medium font-sans">
                    {selectedStation.policy}
                  </span>
                </div>

                <div className={`grid ${
                  (selectedStation.languages?.length || 3) === 2 
                    ? 'grid-cols-2' 
                    : (selectedStation.languages?.length || 3) === 4 
                    ? 'grid-cols-4' 
                    : 'grid-cols-3'
                } gap-1.5 sm:gap-2 w-full select-none`}>
                  {(selectedStation.languages || ['te', 'hi', 'en']).map((langId) => {
                    const lang = LANGUAGE_CONFIG[langId];
                    if (!lang) return null;

                    return (
                      <div
                        key={lang.id}
                        className="h-11 w-full px-2 rounded-lg text-xs font-sans whitespace-nowrap bg-white text-black font-semibold border border-white shadow-sm flex items-center justify-center cursor-default select-none"
                      >
                        {lang.label}
                      </div>
                    );
                  })}
                </div>
              </div>
              )}

              {/* Row 4: Train Movement Announcements -> Regular Via Route (Arrival / Halting) */}
              {isRegularViaVisible && (
                <div className="col-span-1 lg:col-span-2 w-full animate-fadeIn">
                  <div className="flex items-center justify-between mb-2 select-none font-sans">
                    <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">
                      Via Route
                    </label>
                    <span className="text-[11px] font-sans font-medium text-zinc-500">
                      {activeViaStations.length} Stations
                    </span>
                  </div>

                  {/* Horizontal Scrollable Stations - Full Width across container */}
                  <div 
                    onWheel={(e) => {
                      if (e.deltaY !== 0) e.currentTarget.scrollLeft += e.deltaY;
                    }}
                    className="flex items-center gap-2 flex-nowrap overflow-x-auto no-scrollbar scroll-smooth h-11 w-full"
                  >
                    {activeViaStations.map((stn) => (
                      <div
                        key={stn}
                        className="h-11 px-3.5 rounded-lg bg-transparent border border-white/20 hover:border-white/40 text-zinc-300 text-xs font-sans shrink-0 flex items-center select-none transition-colors"
                      >
                        <span className="text-white font-medium">{stn}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Row 4: Diverted Phase -> Dual Inputs (Regular Route Skip [x] + Diverted Via Stations Dropdown) */}
              {isDivertedPanelVisible && (
                <div className="col-span-1 lg:col-span-2 w-full grid grid-cols-1 lg:grid-cols-2 gap-x-8 gap-y-5 relative z-20">
                  
                  {/* Left: Regular Default Route (Click × to Skip / Cut Blocked Stations) */}
                  <div className="w-full">
                    <div className="h-6 flex items-center justify-between mb-2 select-none font-sans">
                      <div className="flex items-center gap-2">
                        <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">
                          Default Route (Regular Via)
                        </label>
                        {skippedViaStations.length > 0 && (
                          <span className="text-[10px] font-sans font-medium px-2 py-0.5 rounded border text-red-300 border-red-500/35 bg-red-500/10">
                            {skippedViaStations.length} Skipped
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-sans font-medium text-zinc-500">
                        Click × to skip
                      </span>
                    </div>

                    <div 
                      onWheel={(e) => {
                        if (e.deltaY !== 0) e.currentTarget.scrollLeft += e.deltaY;
                      }}
                      className="flex items-center gap-2 flex-nowrap overflow-x-auto no-scrollbar scroll-smooth h-11 w-full"
                    >
                      {regularViaStations.length > 0 ? (
                        regularViaStations.map((stn) => {
                          const isSkipped = skippedViaStations.includes(stn);
                          return (
                            <button
                              key={stn}
                              type="button"
                              onClick={() => handleToggleSkipRegularVia(stn)}
                              title={isSkipped ? 'Click to restore regular station' : 'Click to mark station as blocked / skipped'}
                              className={`h-11 px-3 rounded-lg border text-xs font-sans shrink-0 flex items-center gap-2 select-none transition-colors cursor-pointer ${
                                isSkipped
                                  ? 'bg-red-500/10 border-red-500/35 text-zinc-400 hover:border-red-400/60'
                                  : 'bg-transparent border-white/25 hover:border-white/50 text-white'
                              }`}
                            >
                              <span className={isSkipped ? 'line-through text-zinc-500' : 'text-white font-medium'}>
                                {stn}
                              </span>
                              <span className={`text-xs font-bold leading-none ${isSkipped ? 'text-zinc-400' : 'text-zinc-400 hover:text-red-400'}`}>
                                {isSkipped ? '↺' : '×'}
                              </span>
                            </button>
                          );
                        })
                      ) : (
                        <div className="h-11 w-full px-3.5 rounded-lg border border-white/15 flex items-center text-xs text-zinc-500 font-sans">
                          Direct route — no regular intermediate via stations
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right: Add Diverted Stations (New Alternate Route Dropdown + Selected Chips) */}
                  <div className="w-full relative z-40" ref={divertedDropdownRef}>
                    <div className="h-6 flex items-center justify-between mb-2 select-none font-sans">
                      <div className="flex items-center gap-2">
                        <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">
                          Diverted Via Stations (New Route)
                        </label>
                        {isDivertedSelectionPending ? (
                          <span className="text-[10px] font-sans font-medium px-2 py-0.5 rounded border text-amber-300 border-amber-400/40 bg-amber-500/10">
                            Skip or Add Stations
                          </span>
                        ) : divertedAddedStations.length > 0 ? (
                          <span className="text-[10px] font-sans font-medium px-2 py-0.5 rounded border text-emerald-300 border-emerald-400/40 bg-emerald-500/10">
                            {divertedAddedStations.length} Added
                          </span>
                        ) : (
                          <span className="text-[10px] font-sans font-medium px-2 py-0.5 rounded border text-sky-300 border-sky-400/40 bg-sky-500/10">
                            {remainingRegularVia.length} Active Route
                          </span>
                        )}
                      </div>
                      {divertedAddedStations.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            stopActiveBroadcast();
                            setDivertedAddedStations([]);
                          }}
                          className="text-[11px] font-sans font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer"
                        >
                          Clear All
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2 w-full">
                      {/* Multi-Select Searchable Dropdown Trigger */}
                      <button
                        type="button"
                        onClick={() => setIsDivertedDropdownOpen((open) => !open)}
                        className="h-11 px-3.5 rounded-lg bg-transparent border border-white/25 hover:border-white/50 text-left flex items-center justify-between gap-2 text-xs font-sans shrink-0 transition-colors cursor-pointer select-none"
                      >
                        <span className="text-white font-medium whitespace-nowrap">+ Add Diverted Stations</span>
                        <svg 
                          className={`w-3.5 h-3.5 text-zinc-400 shrink-0 transition-transform duration-200 ${isDivertedDropdownOpen ? 'rotate-180 text-white' : ''}`} 
                          viewBox="0 0 24 24" 
                          fill="none" 
                          stroke="currentColor" 
                          strokeWidth="2" 
                          strokeLinecap="round" 
                          strokeLinejoin="round"
                        >
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </button>

                      {/* Horizontal Scrollable Added Alternate Stations */}
                      <div 
                        onWheel={(e) => {
                          if (e.deltaY !== 0) e.currentTarget.scrollLeft += e.deltaY;
                        }}
                        className="flex-1 flex items-center gap-2 flex-nowrap overflow-x-auto no-scrollbar scroll-smooth h-11 min-w-0"
                      >
                        {divertedAddedStations.length > 0 ? (
                          divertedAddedStations.map((stnObj) => (
                            <button
                              key={stnObj.code}
                              type="button"
                              onClick={() => handleRemoveDivertedStation(stnObj.code)}
                              title="Click to remove from diverted route"
                              className="h-11 px-3 rounded-lg bg-white text-black border border-white text-xs font-semibold font-sans shrink-0 flex items-center gap-2 select-none transition-colors hover:bg-zinc-200 cursor-pointer"
                            >
                              <span>{stnObj.name} ({stnObj.code})</span>
                              <span className="text-xs font-bold text-zinc-600 leading-none">×</span>
                            </button>
                          ))
                        ) : (
                          <div className="h-11 flex items-center text-xs text-zinc-500 font-sans truncate">
                            {skippedViaStations.length > 0 && remainingRegularVia.length > 0
                              ? `Using remaining: ${remainingRegularVia.map((s) => s.split(' (')[0]).join(', ')}`
                              : 'Pick alternate stations (e.g. Vijayawada, Bhopal)'}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Dropdown Menu (High z-50 above Station Display Board) */}
                    {isDivertedDropdownOpen && (
                      <div className="absolute left-0 top-[calc(100%+6px)] w-full sm:w-80 rounded-lg bg-black border border-white/25 shadow-2xl z-50 overflow-hidden font-sans">
                        <div className="p-2 border-b border-white/10">
                          <input
                            type="text"
                            placeholder="Search alternate station or code..."
                            value={divertedSearchQuery}
                            onChange={(e) => setDivertedSearchQuery(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg bg-transparent border border-white/25 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/60 font-normal"
                            autoFocus
                          />
                        </div>
                        <div className="max-h-56 overflow-y-auto divide-y divide-zinc-900">
                          {DIVERSION_STATION_OPTIONS.filter(
                            (st) =>
                              st.name.toLowerCase().includes(divertedSearchQuery.toLowerCase()) ||
                              st.code.toLowerCase().includes(divertedSearchQuery.toLowerCase())
                          ).map((st) => {
                            const isAdded = divertedAddedStations.some((item) => item.code === st.code);
                            return (
                              <button
                                key={st.code}
                                type="button"
                                onClick={() =>
                                  isAdded
                                    ? handleRemoveDivertedStation(st.code)
                                    : handleAddDivertedStation(st)
                                }
                                className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between transition-colors cursor-pointer ${
                                  isAdded ? 'bg-zinc-900 text-white' : 'hover:bg-zinc-900/60 text-zinc-300 hover:text-white'
                                }`}
                              >
                                <span className="text-xs font-medium">
                                  {st.name} <span className="text-zinc-500 font-normal">({st.code})</span>
                                </span>
                                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded border ${
                                  isAdded
                                    ? 'bg-white text-black border-white'
                                    : 'border-white/20 text-zinc-400'
                                }`}>
                                  {isAdded ? 'Added ✓' : '+ Add'}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              )}

              {/* Row 4: Coach Guidance Announcements -> Full-Width IPIS / CGDB Rake Editor */}
              {selectedCategory === 'coach' && (() => {
                const displayCoaches = isEditingRake ? draftCoaches : committedCoaches;
                return (
                  <div className="relative z-20 col-span-1 lg:col-span-2 w-full">
                    <div className="flex flex-wrap items-center justify-between gap-2.5 mb-2.5 select-none font-sans">
                      <div className="flex flex-wrap items-center gap-2">
                        <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">
                          Train Coaches (Engine → Guard Rake)
                        </label>
                        <span className="text-[11px] font-sans font-medium text-zinc-500">
                          • {displayCoaches.length} Coaches
                        </span>
                        {isEditingRake ? (
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-sans font-medium px-2 py-0.5 rounded border border-amber-400/40 bg-amber-500/10 text-amber-300">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                            Edit Mode • Broadcast Locked
                          </span>
                        ) : isRakeModified ? (
                          <span className="text-[10px] font-sans font-medium px-2 py-0.5 rounded border border-white/25 bg-transparent text-zinc-300">
                            CGDB Updated
                          </span>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {!isEditingRake ? (
                          <>
                            {coachGuidanceMode === 'front_rear' && (
                              <div className="inline-flex items-center gap-1 p-0.5 rounded-md bg-black border border-white/20">
                                <button
                                  type="button"
                                  onClick={() => {
                                    stopActiveBroadcast();
                                    setCoachPlacement('front');
                                  }}
                                  className={`px-2.5 py-0.5 rounded text-[11px] font-sans transition-colors cursor-pointer ${
                                    coachPlacement === 'front'
                                      ? 'bg-white text-black font-semibold'
                                      : 'text-zinc-400 hover:text-white'
                                  }`}
                                >
                                  Front
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    stopActiveBroadcast();
                                    setCoachPlacement('rear');
                                  }}
                                  className={`px-2.5 py-0.5 rounded text-[11px] font-sans transition-colors cursor-pointer ${
                                    coachPlacement === 'rear'
                                      ? 'bg-white text-black font-semibold'
                                      : 'text-zinc-400 hover:text-white'
                                  }`}
                                >
                                  Rear
                                </button>
                              </div>
                            )}

                            {isRakeModified && (
                              <button
                                type="button"
                                onClick={handleResetDefaultRake}
                                className="h-7 px-2.5 rounded-md bg-transparent border border-white/20 hover:border-white/50 text-[11px] font-sans text-zinc-300 hover:text-white transition-colors cursor-pointer"
                                title="Reset back to default NTES rake composition"
                              >
                                Reset Default
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={handleEnterRakeEdit}
                              className="h-7 px-3 rounded-md bg-transparent border border-white/25 hover:border-white/50 text-[11px] font-sans font-medium text-zinc-200 hover:text-white transition-colors cursor-pointer flex items-center gap-1.5"
                            >
                              <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M12 20h9" />
                                <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                              </svg>
                              <span>Edit Rake</span>
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={handleReverseDraftRake}
                              className="h-7 px-2.5 rounded-md bg-transparent border border-white/25 hover:border-white/50 text-[11px] font-sans text-zinc-200 hover:text-white transition-colors cursor-pointer flex items-center gap-1"
                              title="Reverse full coach order (e.g. engine reversal at junction)"
                            >
                              <span>⇄</span>
                              <span>Reverse</span>
                            </button>

                            <button
                              type="button"
                              onClick={handleResetDefaultRake}
                              className="h-7 px-2.5 rounded-md bg-transparent border border-white/20 hover:border-white/50 text-[11px] font-sans text-zinc-300 hover:text-white transition-colors cursor-pointer"
                              title="Load master default rake"
                            >
                              Load Default
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOpenCoachEditor(null)}
                              className={`h-7 px-2.5 rounded-md border bg-transparent text-[11px] font-sans transition-colors cursor-pointer ${
                                isAddCoachOpen && editingCoachIndex === null
                                  ? 'border-white text-white font-medium'
                                  : 'border-white/25 hover:border-white/50 text-zinc-200 hover:text-white'
                              }`}
                            >
                              + Add Coach
                            </button>

                            <button
                              type="button"
                              onClick={handleCancelRakeEdit}
                              className="h-7 px-2.5 rounded-md bg-transparent border border-white/20 hover:border-white/40 text-[11px] font-sans text-zinc-400 hover:text-white transition-colors cursor-pointer"
                            >
                              Cancel
                            </button>

                            <button
                              type="button"
                              onClick={handleSaveRakeChanges}
                              className="h-7 px-3 rounded-md bg-white hover:bg-zinc-200 text-black text-[11px] font-sans font-semibold transition-colors cursor-pointer shadow-sm"
                            >
                              Save &amp; Update CGDB
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Horizontal Scrollable Coaches - Full Width across container */}
                    <div 
                      onWheel={(e) => {
                        if (e.deltaY !== 0) e.currentTarget.scrollLeft += e.deltaY;
                      }}
                      className={`flex items-center gap-1.5 sm:gap-2 flex-nowrap overflow-x-auto no-scrollbar scroll-smooth min-h-[44px] w-full ${
                        isEditingRake ? 'py-1' : ''
                      }`}
                    >
                      {displayCoaches.map((coach, idx, arr) => {
                        const isEngine = coach === 'ENG' || coach === 'DTC';
                        const isAC = coach.startsWith('A') || coach.startsWith('B') || coach.startsWith('H') || coach.startsWith('E') || coach.startsWith('C');
                        const isSpotActive = !isEditingRake && coachGuidanceMode === 'front_rear' && selectedSpotCoach === coach;
                        const isEditedHere = isEditingRake && editingCoachIndex === idx;

                        if (isEditingRake) {
                          return (
                            <div
                              key={`${coach}-${idx}`}
                              draggable
                              onDragStart={() => setDragCoachIdx(idx)}
                              onDragOver={(e) => e.preventDefault()}
                              onDrop={() => handleDropDraftCoach(idx)}
                              onDragEnd={() => setDragCoachIdx(null)}
                              className={`h-11 px-1.5 rounded-lg border bg-transparent text-xs font-sans shrink-0 flex items-center gap-1 select-none transition-colors ${
                                dragCoachIdx === idx
                                  ? 'opacity-45 border-white/60'
                                  : isEditedHere
                                  ? 'border-white text-white'
                                  : isEngine
                                  ? 'border-white/45 text-white'
                                  : 'border-white/25 text-zinc-200 hover:border-white/50'
                              }`}
                              title="Drag to reorder, click coach to change, or use < > / ×"
                            >
                              <button
                                type="button"
                                disabled={idx === 0}
                                onClick={() => handleMoveDraftCoach(idx, -1)}
                                className={`w-5 h-7 rounded flex items-center justify-center text-[11px] transition-colors ${
                                  idx === 0 ? 'text-zinc-700 cursor-not-allowed' : 'text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer'
                                }`}
                                aria-label={`Move ${coach} left`}
                                title="Swap left"
                              >
                                ‹
                              </button>
                              <button
                                type="button"
                                onClick={() => handleOpenCoachEditor(idx)}
                                className="px-1.5 h-7 rounded font-medium hover:bg-zinc-800/80 transition-colors cursor-pointer"
                                title="Click to change coach type/number"
                              >
                                {coach}
                              </button>
                              <button
                                type="button"
                                disabled={idx === arr.length - 1}
                                onClick={() => handleMoveDraftCoach(idx, 1)}
                                className={`w-5 h-7 rounded flex items-center justify-center text-[11px] transition-colors ${
                                  idx === arr.length - 1 ? 'text-zinc-700 cursor-not-allowed' : 'text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer'
                                }`}
                                aria-label={`Move ${coach} right`}
                                title="Swap right"
                              >
                                ›
                              </button>
                              <button
                                type="button"
                                disabled={arr.length <= 1}
                                onClick={() => handleRemoveDraftCoach(idx)}
                                className={`w-5 h-7 rounded flex items-center justify-center text-xs transition-colors ${
                                  arr.length <= 1 ? 'text-zinc-700 cursor-not-allowed' : 'text-zinc-500 hover:text-red-400 hover:bg-red-500/10 cursor-pointer'
                                }`}
                                aria-label={`Detach ${coach}`}
                                title="Temporary detach for today"
                              >
                                ×
                              </button>
                            </div>
                          );
                        }

                        return (
                          <button
                            key={`${coach}-${idx}`}
                            type="button"
                            onClick={() => {
                              if (coachGuidanceMode !== 'front_rear') return;
                              stopActiveBroadcast();
                              setSelectedSpotCoach(coach);
                              setCoachPlacement(idx >= arr.length / 2 ? 'rear' : 'front');
                            }}
                            className={`h-11 px-3.5 rounded-lg text-xs font-sans shrink-0 flex items-center justify-center select-none transition-colors ${
                              isSpotActive
                                ? 'bg-white text-black border border-white font-semibold cursor-pointer shadow-sm'
                                : isEngine
                                ? `bg-transparent border border-white/40 text-white font-semibold ${coachGuidanceMode === 'front_rear' ? 'cursor-pointer hover:border-white/70' : 'cursor-default'}`
                                : isAC
                                ? `bg-transparent border border-white/25 text-zinc-200 font-medium ${coachGuidanceMode === 'front_rear' ? 'cursor-pointer hover:border-white/60' : 'hover:border-white/50 cursor-default'}`
                                : `bg-transparent border border-white/15 text-zinc-400 font-normal ${coachGuidanceMode === 'front_rear' ? 'cursor-pointer hover:border-white/50 hover:text-white' : 'hover:border-white/35 cursor-default'}`
                            }`}
                          >
                            {coach}
                          </button>
                        );
                      })}
                    </div>

                    {/* Inline Add / Edit Coach Strip */}
                    {isEditingRake && isAddCoachOpen && (
                      <div className="mt-2.5 p-2.5 rounded-lg bg-zinc-950 border border-white/20 flex flex-wrap items-center gap-2.5 font-sans">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                          {editingCoachIndex !== null ? `Change Coach #${editingCoachIndex + 1}:` : 'Add Coach:'}
                        </span>

                        {/* Custom Coach Type / Series Dropdown */}
                        <div className="relative" ref={coachPrefixRef}>
                          <button
                            type="button"
                            onClick={() => {
                              setIsCoachPrefixOpen((o) => !o);
                              setIsCoachNumberOpen(false);
                            }}
                            aria-label="Coach Prefix or Type"
                            className="h-8 px-3 rounded-md bg-black border border-white/25 hover:border-white/50 text-xs text-white flex items-center gap-2 transition-colors cursor-pointer select-none"
                          >
                            <span className="text-zinc-400 text-[11px]">Type</span>
                            <span className="font-semibold text-white">{newCoachPrefix}</span>
                            <svg
                              className={`w-3.5 h-3.5 text-zinc-400 shrink-0 transition-transform duration-200 ${isCoachPrefixOpen ? 'rotate-180 text-white' : ''}`}
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="2"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <polyline points="6 9 12 15 18 9" />
                            </svg>
                          </button>

                          {isCoachPrefixOpen && (
                            <div className="absolute left-0 top-[calc(100%+6px)] w-64 rounded-lg bg-zinc-950 border border-white/25 shadow-[0_16px_40px_rgba(0,0,0,0.95)] z-50 p-2.5 flex flex-col gap-2.5">
                              <div>
                                <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                                  Standard Coaches
                                </div>
                                <div className="grid grid-cols-4 gap-1">
                                  {COACH_STANDALONE_TYPES.map((t) => (
                                    <button
                                      key={t}
                                      type="button"
                                      onClick={() => {
                                        setNewCoachPrefix(t);
                                        setIsCoachPrefixOpen(false);
                                      }}
                                      className={`h-7 rounded text-[11px] font-sans transition-colors cursor-pointer ${
                                        newCoachPrefix === t
                                          ? 'bg-white text-black font-semibold'
                                          : 'bg-black border border-white/15 text-zinc-300 hover:border-white/40 hover:text-white'
                                      }`}
                                    >
                                      {t}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <div>
                                <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-1.5">
                                  Numbered Series
                                </div>
                                <div className="grid grid-cols-4 gap-1">
                                  {COACH_NUMBERED_PREFIXES.map((p) => (
                                    <button
                                      key={p}
                                      type="button"
                                      onClick={() => {
                                        setNewCoachPrefix(p);
                                        setIsCoachPrefixOpen(false);
                                      }}
                                      className={`h-7 rounded text-[11px] font-sans transition-colors cursor-pointer ${
                                        newCoachPrefix === p
                                          ? 'bg-white text-black font-semibold'
                                          : 'bg-black border border-white/15 text-zinc-300 hover:border-white/40 hover:text-white'
                                      }`}
                                    >
                                      {p}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Custom Coach Number (1-24) Dropdown */}
                        {COACH_NUMBERED_PREFIXES.includes(newCoachPrefix) && (
                          <div className="relative" ref={coachNumberRef}>
                            <button
                              type="button"
                              onClick={() => {
                                setIsCoachNumberOpen((o) => !o);
                                setIsCoachPrefixOpen(false);
                              }}
                              aria-label="Coach Number"
                              className="h-8 px-3 rounded-md bg-black border border-white/25 hover:border-white/50 text-xs text-white flex items-center gap-2 transition-colors cursor-pointer select-none"
                            >
                              <span className="text-zinc-400 text-[11px]">No.</span>
                              <span className="font-semibold text-white">{newCoachNumber}</span>
                              <svg
                                className={`w-3.5 h-3.5 text-zinc-400 shrink-0 transition-transform duration-200 ${isCoachNumberOpen ? 'rotate-180 text-white' : ''}`}
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <polyline points="6 9 12 15 18 9" />
                              </svg>
                            </button>

                            {isCoachNumberOpen && (
                              <div className="absolute left-0 top-[calc(100%+6px)] w-56 rounded-lg bg-zinc-950 border border-white/25 shadow-[0_16px_40px_rgba(0,0,0,0.95)] z-50 p-2">
                                <div className="grid grid-cols-6 gap-1">
                                  {Array.from({ length: 24 }, (_, i) => String(i + 1)).map((n) => (
                                    <button
                                      key={n}
                                      type="button"
                                      onClick={() => {
                                        setNewCoachNumber(n);
                                        setIsCoachNumberOpen(false);
                                      }}
                                      className={`h-7 rounded text-[11px] font-sans transition-colors cursor-pointer ${
                                        newCoachNumber === n
                                          ? 'bg-white text-black font-semibold'
                                          : 'bg-black border border-white/15 text-zinc-300 hover:border-white/40 hover:text-white'
                                      }`}
                                    >
                                      {n}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={() => {
                            setIsCoachPrefixOpen(false);
                            setIsCoachNumberOpen(false);
                            handleApplyCoachBuilder();
                          }}
                          className="h-8 px-3 rounded-md bg-white hover:bg-zinc-200 text-black text-xs font-semibold transition-colors cursor-pointer"
                        >
                          {editingCoachIndex !== null ? 'Update Coach' : '+ Add Coach'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsCoachPrefixOpen(false);
                            setIsCoachNumberOpen(false);
                            setIsAddCoachOpen(false);
                            setEditingCoachIndex(null);
                          }}
                          className="h-8 px-2.5 rounded-md border border-white/15 hover:border-white/40 text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer"
                        >
                          Close
                        </button>
                      </div>
                    )}
                  </div>
                );
              })()}

            </div>

            {/* Commercial Mode: Clean Minimal Audio Spot Progress Bar (No Station Display Board Needed) */}
            {selectedCategory === 'commercial' ? (
              <div className="relative z-10 w-full mt-6 pt-5 border-t border-zinc-800/80 select-none animate-fadeIn">
                <div className="rounded-lg border border-white/15 bg-transparent px-4 py-3.5 flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-3 font-sans">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                        isBroadcastingActive ? 'bg-sky-400 animate-pulse' : 'bg-zinc-600'
                      }`} />
                      <span className="text-xs sm:text-[13px] font-medium text-white truncate">
                        {activeCommercialAd ? activeCommercialAd.title : 'No Commercial Ad Active'}
                      </span>
                    </div>
                    <span className="text-[11px] font-sans font-medium text-zinc-400 shrink-0 tabular-nums">
                      {(() => {
                        const displayTotal = isBroadcastingActive || commercialPlaybackTime.current > 0
                          ? commercialPlaybackTime.total
                          : (activeCommercialAd?.durationSec || 0);
                        const cur = Math.min(displayTotal, commercialPlaybackTime.current || 0);
                        const isAtEnd = !isBroadcastingActive && cur >= displayTotal - 0.1 && displayTotal > 0;
                        const fmt = (sec, roundMode) => {
                          const totalS = roundMode ? Math.round(sec) : Math.floor(sec);
                          return `${Math.floor(totalS / 60)}:${String(totalS % 60).padStart(2, '0')}`;
                        };
                        return `${fmt(cur, isAtEnd)} / ${fmt(displayTotal, true)}`;
                      })()}
                    </span>
                  </div>
                  <div className="w-full h-1 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-white transition-all duration-150"
                      style={{
                        width: `${Math.min(100, Math.max(0, ((commercialPlaybackTime.current || 0) / (commercialPlaybackTime.total || 1)) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            ) : (
            <div className="relative z-10 w-full mt-6 pt-5 border-t border-zinc-800/80 flex flex-col gap-2.5 select-none animate-fadeIn">
              <div className="h-6 flex items-center justify-between mb-1 select-none font-sans">
                <div className="flex items-center gap-2">
                  <label className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400 font-sans">
                    Station Display Board
                  </label>
                  {isRakeEditLocked && (
                    <span className="text-[10px] font-sans font-medium text-amber-300 px-2 py-0.5 rounded border border-amber-400/35 bg-amber-500/10">
                      CGDB Locked • Save Draft to Push
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-sans font-medium text-zinc-500">
                  {selectedStation.code} • {selectedStation.policy}
                </span>
              </div>

              <div className="w-full flex flex-col gap-2.5">
                {(selectedStation.languages || ['te', 'hi', 'en']).map((langCode) => {
                  const text = generateAnnouncementText(langCode, {
                    train: selectedTrain,
                    coaches: committedCoaches,
                    platform: selectedPlatform,
                    oldPlatform: selectedTrain?.platform || 'PF 1',
                    phase: selectedPhase,
                    category: selectedCategory,
                    coachGuidanceMode,
                    spotCoach: selectedSpotCoach,
                    coachPlacement,
                    securityAlertId: selectedSecurityAlert,
                    viaStations: activeViaStations,
                    skippedStations: isDiverted ? skippedViaStations : [],
                    scheduledHours: customHours || scheduledHours || '06',
                    scheduledMins: customMins || scheduledMins || '45',
                    delayHours: delayInfo?.delayHours || 0,
                    delayMinutes: delayInfo?.delayMinutes || 0,
                    isUrgent: isEffectiveUrgent,
                  });

                  const fontClass =
                    langCode === 'te' ? 'font-telugu' :
                    langCode === 'hi' ? 'font-hindi' :
                    langCode === 'ta' ? 'font-tamil' :
                    langCode === 'ml' ? 'font-malayalam' :
                    'font-sans';

                  const prog = broadcastProgress.langProgress?.[langCode] || 0;
                  const isActive = isBroadcastingActive && broadcastProgress.activeLang === langCode;
                  const isCompleted = prog >= 0.999;
                  const audioPending = selectedCategory === 'security' && !hasSecurityAlertAudio(selectedSecurityAlert, langCode);

                  return (
                    <StationAnnouncementCard
                      key={langCode}
                      langCode={langCode}
                      text={text}
                      fontClass={fontClass}
                      progress={prog}
                      isActive={isActive}
                      isCompleted={isCompleted}
                      audioPending={audioPending}
                    />
                  );
                })}
              </div>
            </div>
            )}

            {/* Bottom Action Bar: SaaS Level (Status Left, Clear Manual / Auto Controls Right) */}
            <div className="w-full mt-6 pt-5 border-t border-zinc-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 select-none">
              
              {/* Left: Audio System Status & Auto Priority Badge */}
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm sm:text-[15px] font-outfit text-zinc-300 font-medium tracking-wide">
                  {selectedStation.name.replace(' Junction', '')} P.A. {systemMode === 'auto' ? (isAutoRunning ? 'Auto Running' : 'Auto Ready') : 'Online'}
                </span>
                {systemMode === 'manual' && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full border border-white/15 bg-transparent text-[11px] font-sans font-medium text-zinc-400 uppercase tracking-wider">
                    Manual Control
                  </span>
                )}
                {isEffectiveUrgent && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-red-600/15 border border-red-500/40 text-[11px] font-sans font-semibold text-red-400 uppercase tracking-wider">
                    Auto High Priority
                  </span>
                )}
              </div>

              {/* Right: Clear Mode-Specific Primary Controls */}
              {systemMode === 'auto' ? (
                isAutoRunning ? (
                  <div className="w-full sm:w-auto flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleManualOverrideFromAuto}
                      className="flex-1 sm:flex-initial px-5 h-11 rounded-lg border border-white/30 bg-transparent hover:bg-white/10 text-white font-semibold text-xs sm:text-[13px] font-sans tracking-tight transition-colors flex items-center justify-center gap-2 cursor-pointer select-none"
                    >
                      <span>Manual Override</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleStopAutoPa}
                      className="flex-1 sm:flex-initial px-7 h-11 rounded-lg bg-white hover:bg-zinc-200 text-black font-semibold text-xs sm:text-[13px] font-sans tracking-tight transition-colors flex items-center justify-center gap-2.5 cursor-pointer select-none shadow-sm"
                    >
                      <span className="w-2.5 h-2.5 rounded-[2px] bg-black shrink-0" />
                      <span>Stop Auto PA</span>
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={autoQueue.length === 0}
                    onClick={handleStartAutoPa}
                    className={`w-full sm:w-auto px-8 h-11 rounded-lg font-semibold text-xs sm:text-[13px] font-sans tracking-tight transition-colors flex items-center justify-center gap-2.5 select-none shadow-sm ${
                      autoQueue.length === 0
                        ? 'bg-zinc-900 border border-zinc-700/80 text-zinc-500 cursor-not-allowed'
                        : 'bg-white hover:bg-zinc-200 text-black cursor-pointer'
                    }`}
                  >
                    <svg className="w-4 h-4 text-black shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="5 3 19 12 5 21 5 3" fill="currentColor" />
                    </svg>
                    <span>Start Auto PA</span>
                  </button>
                )
              ) : (
                <button
                  type="button"
                  disabled={!isBroadcastingActive && isBroadcastBlocked}
                  onClick={handleStartAnnouncement}
                  title={
                    isPlatformChangePending
                      ? `Select a different platform from ${assignedPlatform} to start announcement`
                      : isDivertedSelectionPending
                      ? 'Add at least 1 diverted alternate station to start announcement'
                      : isRakeEditLocked
                      ? 'Click Save & Update CGDB before broadcasting'
                      : isCommercialMissingForStation
                      ? `No commercial ad uploaded for ${selectedStation.name} languages yet`
                      : undefined
                  }
                  className={`w-full sm:w-auto px-8 h-11 rounded-lg font-semibold text-xs sm:text-[13px] font-sans tracking-tight transition-colors flex items-center justify-center gap-2.5 select-none shadow-sm ${
                    !isBroadcastingActive && isBroadcastBlocked
                      ? 'bg-zinc-900 border border-zinc-700/80 text-zinc-500 cursor-not-allowed'
                      : 'bg-white hover:bg-zinc-200 text-black cursor-pointer'
                  }`}
                >
                  {isBroadcastingActive ? (
                    <>
                      <svg className="w-4 h-4 text-black shrink-0 animate-pulse" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="2" fill="currentColor" />
                        <path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49" />
                        <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 19.07a10 10 0 0 1 0-14.14" />
                      </svg>
                      <span>{selectedCategory === 'commercial' ? 'Stop Commercial' : 'Stop Announcement'}</span>
                    </>
                  ) : isPlatformChangePending ? (
                    <span>Select New Platform</span>
                  ) : isDivertedSelectionPending ? (
                    <span>Add Diverted Route</span>
                  ) : isRakeEditLocked ? (
                    <span>Save &amp; Update CGDB First</span>
                  ) : isCommercialMissingForStation ? (
                    <span>No Regional Ad Slot</span>
                  ) : (
                    <>
                      <svg className="w-4 h-4 text-black shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="2" fill="currentColor" />
                        <path d="M16.24 7.76a6 6 0 0 1 0 8.49m-8.48-.01a6 6 0 0 1 0-8.49" />
                        <path d="M19.07 4.93a10 10 0 0 1 0 14.14M4.93 19.07a10 10 0 0 1 0-14.14" />
                      </svg>
                      <span>{selectedCategory === 'commercial' ? 'Play Commercial Spot' : 'Start Announcement'}</span>
                    </>
                  )}
                </button>
              )}

            </div>

          </div>

          {/* Full-Width Main Station LED Display Board (TADDB — Read-Only, Updates Only On Confirmed Broadcast Start) */}
          <StationTaddbBoard
            station={selectedStation}
            trains={stationServingTrains}
            trainTranslations={TRANSLATION_MAP.trains}
            liveTrainOverrides={liveTrainOverrides}
          />

          {/* Full-Width Bottom Station Panel: Audio-Synced Commercial Ad Screen (Left) + Passenger Live QR (Right) */}
          <StationCommercialAndQrPanel
            station={selectedStation}
            displayAd={displayCommercialAd}
            stationVideoAds={stationVideoAds}
            isCommercialBroadcasting={isBroadcastingActive && commercialSyncState.isPlaying}
            adClipActive={commercialSyncState.adClipActive}
            adClipTime={commercialSyncState.clipTime}
            commercialPlaybackTime={commercialPlaybackTime}
          />

        </div>
      ) : activeMode ? (
          <div className="w-full max-w-xl bg-black border border-zinc-800 rounded-xl p-8 flex flex-col items-center text-center">
            <div className="w-14 h-14 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-white mb-4">
              <img
                src={
                  activeMode === 'road'
                    ? '/road_coach_bus.png'
                    : '/air_plane_cockpit.png'
                }
                alt="Active Mode Vehicle"
                className="h-10 w-auto object-contain"
              />
            </div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-zinc-900 border border-zinc-800 text-[11px] font-sans text-zinc-300 uppercase tracking-widest mb-3">
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
              <span>Dedicated {activeMode.toUpperCase()} Engine • Active</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {activeMode === 'road'
                ? 'Roadways Fleet Console'
                : 'Airways Terminal Console'}
            </h2>
            <p className="text-sm text-zinc-400 mt-2 max-w-md">
              Route: <span className="font-sans font-medium text-white">/console/{activeMode}</span> • Multi-lingual automated dispatch &amp; real-time passenger sync engine.
            </p>
            <div className="mt-8 flex gap-3">
              <button
                type="button"
                onClick={() => onSelectMode ? onSelectMode(null) : null}
                className="px-4 py-2.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs sm:text-[13px] font-medium text-white transition-colors cursor-pointer select-none"
              >
                ← Switch Mode
              </button>
            </div>
          </div>
        ) : (
          /* 3 Modes Selection Grid with Generous Middle Spacing */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10 lg:gap-12 xl:gap-14 max-w-[1380px] w-full px-2">
            {modeData.map((item) => (
              <div
                key={item.id}
                className="group w-full bg-black border border-zinc-800 hover:border-zinc-700/80 rounded-xl p-6 sm:p-7 flex flex-col justify-between transition-colors"
              >
                <div>
                  {/* Top Row: Left-Edge Vehicle Icon & Vertically Centered Mode Label */}
                  <div className="flex items-center justify-between pb-4 border-b border-zinc-900">
                    <div className="flex items-center">
                      <img 
                        src={item.icon} 
                        alt={item.alt} 
                        className="h-16 sm:h-20 w-auto object-contain brightness-100 select-none pointer-events-none group-hover:translate-x-1.5 transition-transform duration-300"
                      />
                    </div>

                    <span className="text-sm font-semibold tracking-wide text-zinc-400 font-sans select-none">
                      {item.modeNum}
                    </span>
                  </div>

                  {/* Mode Title & Core Purpose */}
                  <div className="mt-5">
                    <h3 className="text-xl sm:text-[22px] font-bold text-white tracking-tight leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[13px] text-zinc-400 leading-relaxed mt-2 font-normal min-h-[40px]">
                      {item.purpose}
                    </p>
                  </div>

                  {/* Flat Solid Hairline Divider */}
                  <div className="w-full h-px bg-zinc-800/80 my-5" />

                  {/* Key Engine Specs (Clean Modern Typography) */}
                  <div className="flex flex-col gap-2.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 font-sans select-none">
                      Key Engine Specs
                    </span>
                    <div className="flex flex-col gap-2 pt-0.5">
                      {item.specs.map((spec, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2.5 text-[13px] font-medium text-zinc-300 font-sans tracking-tight"
                        >
                          <svg className="w-3.5 h-3.5 text-zinc-500 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          <span>{spec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Primary Launch Action (Main Button) */}
                <button
                  type="button"
                  onClick={() => onSelectMode ? onSelectMode(item.id) : null}
                  className="w-full mt-7 py-3 px-4 rounded-lg bg-white hover:bg-zinc-200 text-black font-semibold text-[13px] tracking-tight transition-colors flex items-center justify-center gap-2 select-none cursor-pointer"
                >
                  <span>{item.btnText}</span>
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="12 5 19 12 12 19" />
                  </svg>
                </button>

              </div>
            ))}
          </div>
        )}

      </main>

    </div>
  );
}
