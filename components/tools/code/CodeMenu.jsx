import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { 
  Book, 
  Zap, 
  Cable, 
  Building2, 
  Factory, 
  Truck, 
  Waves, 
  Shield, 
  Lightbulb,
  CircuitBoard,
  Battery,
  Radio,
  Flame,
  Droplets,
  Wind,
  Sun,
  Car,
  Server,
  AlertTriangle,
  Settings,
  FileText
} from 'lucide-react-native';

// NEC Code Reference Data organized by chapter
const necArticles = {
  'Chapter 1 - General': [
    { id: '90', title: 'Article 90 - Introduction', description: 'Purpose, scope, and enforcement of the NEC. Defines what the code covers and how it should be applied.' },
    { id: '100', title: 'Article 100 - Definitions', description: 'Definitions of terms used throughout the NEC. Essential for understanding code language.' },
    { id: '110', title: 'Article 110 - Requirements for Electrical Installations', description: 'General requirements including examination, installation, use, access, spaces, and working clearances.' },
  ],
  'Chapter 2 - Wiring and Protection': [
    { id: '200', title: 'Article 200 - Use and Identification of Grounded Conductors', description: 'Requirements for identifying and using grounded (neutral) conductors.' },
    { id: '210', title: 'Article 210 - Branch Circuits', description: 'Branch circuit ratings, outlet requirements, GFCI/AFCI requirements, and load calculations.' },
    { id: '215', title: 'Article 215 - Feeders', description: 'Feeder ampacity, overcurrent protection, and load calculations.' },
    { id: '220', title: 'Article 220 - Branch-Circuit, Feeder, and Service Load Calculations', description: 'Methods for calculating electrical loads for sizing conductors and equipment.' },
    { id: '225', title: 'Article 225 - Outside Branch Circuits and Feeders', description: 'Requirements for circuits and feeders run outside buildings.' },
    { id: '230', title: 'Article 230 - Services', description: 'Service entrance conductors, equipment, disconnects, and overcurrent protection.' },
    { id: '240', title: 'Article 240 - Overcurrent Protection', description: 'Fuses, circuit breakers, overcurrent device ratings, and conductor protection.' },
    { id: '250', title: 'Article 250 - Grounding and Bonding', description: 'Comprehensive grounding and bonding requirements. One of the most referenced articles.' },
    { id: '280', title: 'Article 280 - Surge Arresters, Over 1 kV', description: 'Installation requirements for surge arresters over 1000 volts.' },
    { id: '285', title: 'Article 285 - Surge-Protective Devices (SPDs), 1 kV or Less', description: 'Requirements for surge protective devices in low voltage systems.' },
  ],
  'Chapter 3 - Wiring Methods and Materials': [
    { id: '300', title: 'Article 300 - General Requirements for Wiring Methods', description: 'General wiring method requirements including protection, securing, and supporting.' },
    { id: '310', title: 'Article 310 - Conductors for General Wiring', description: 'Conductor ampacity tables, insulation types, and installation requirements.' },
    { id: '311', title: 'Article 311 - Medium-Voltage Conductors', description: 'Requirements for conductors rated 2001 to 35,000 volts.' },
    { id: '312', title: 'Article 312 - Cabinets, Cutout Boxes, and Meter Socket Enclosures', description: 'Installation and construction requirements for enclosures.' },
    { id: '314', title: 'Article 314 - Outlet, Device, Pull, and Junction Boxes', description: 'Box fill calculations, sizing, and installation requirements.' },
    { id: '320', title: 'Article 320 - Armored Cable (Type AC)', description: 'Uses, installation, and construction specifications for AC cable.' },
    { id: '322', title: 'Article 322 - Flat Cable Assemblies (Type FC)', description: 'Requirements for flat cable assemblies.' },
    { id: '324', title: 'Article 324 - Flat Conductor Cable (Type FCC)', description: 'Under-carpet wiring system requirements.' },
    { id: '326', title: 'Article 326 - Integrated Gas Spacer Cable (Type IGS)', description: 'Requirements for IGS cable systems.' },
    { id: '328', title: 'Article 328 - Medium-Voltage Cable (Type MV)', description: 'Installation requirements for medium voltage cables.' },
    { id: '330', title: 'Article 330 - Metal-Clad Cable (Type MC)', description: 'Uses, installation, and construction for MC cable.' },
    { id: '332', title: 'Article 332 - Mineral-Insulated, Metal-Sheathed Cable (Type MI)', description: 'Requirements for MI cable installations.' },
    { id: '334', title: 'Article 334 - Nonmetallic-Sheathed Cable (Types NM, NMC, NMS)', description: 'Romex cable uses, installation limits, and requirements.' },
    { id: '336', title: 'Article 336 - Power and Control Tray Cable (Type TC)', description: 'Requirements for TC cable in cable trays.' },
    { id: '338', title: 'Article 338 - Service-Entrance Cable (Types SE and USE)', description: 'Service entrance cable requirements and uses.' },
    { id: '340', title: 'Article 340 - Underground Feeder and Branch-Circuit Cable (Type UF)', description: 'Direct burial cable requirements and uses.' },
    { id: '342', title: 'Article 342 - Intermediate Metal Conduit (Type IMC)', description: 'IMC installation requirements and uses.' },
    { id: '344', title: 'Article 344 - Rigid Metal Conduit (Type RMC)', description: 'RMC installation, bends, supports, and uses.' },
    { id: '348', title: 'Article 348 - Flexible Metal Conduit (Type FMC)', description: 'Flex conduit uses, sizing, and grounding requirements.' },
    { id: '350', title: 'Article 350 - Liquidtight Flexible Metal Conduit (Type LFMC)', description: 'Liquidtight flex conduit requirements.' },
    { id: '352', title: 'Article 352 - Rigid Polyvinyl Chloride Conduit (Type PVC)', description: 'PVC conduit installation, expansion, and support requirements.' },
    { id: '353', title: 'Article 353 - High Density Polyethylene Conduit (Type HDPE)', description: 'HDPE conduit requirements for direct burial.' },
    { id: '354', title: 'Article 354 - Nonmetallic Underground Conduit with Conductors (Type NUCC)', description: 'Factory-assembled underground conduit requirements.' },
    { id: '355', title: 'Article 355 - Reinforced Thermosetting Resin Conduit (Type RTRC)', description: 'Fiberglass conduit installation requirements.' },
    { id: '356', title: 'Article 356 - Liquidtight Flexible Nonmetallic Conduit (Type LFNC)', description: 'Liquidtight nonmetallic flex requirements.' },
    { id: '358', title: 'Article 358 - Electrical Metallic Tubing (Type EMT)', description: 'EMT installation, bends, supports, and connections.' },
    { id: '360', title: 'Article 360 - Flexible Metallic Tubing (Type FMT)', description: 'Flexible metallic tubing requirements.' },
    { id: '362', title: 'Article 362 - Electrical Nonmetallic Tubing (Type ENT)', description: 'Smurf tube uses and installation requirements.' },
    { id: '366', title: 'Article 366 - Auxiliary Gutters', description: 'Wireways and auxiliary gutter requirements.' },
    { id: '368', title: 'Article 368 - Busways', description: 'Busway installation, support, and overcurrent protection.' },
    { id: '370', title: 'Article 370 - Cablebus', description: 'Cablebus system requirements.' },
    { id: '372', title: 'Article 372 - Cellular Concrete Floor Raceways', description: 'Requirements for raceways in cellular concrete floors.' },
    { id: '374', title: 'Article 374 - Cellular Metal Floor Raceways', description: 'Requirements for raceways in cellular metal floors.' },
    { id: '376', title: 'Article 376 - Metal Wireways', description: 'Metal wireway fill, splices, and installation.' },
    { id: '378', title: 'Article 378 - Nonmetallic Wireways', description: 'Nonmetallic wireway requirements.' },
    { id: '380', title: 'Article 380 - Multioutlet Assembly', description: 'Plug strip and multioutlet assembly requirements.' },
    { id: '382', title: 'Article 382 - Nonmetallic Extensions', description: 'Surface-mounted nonmetallic wiring extensions.' },
    { id: '384', title: 'Article 384 - Strut-Type Channel Raceways', description: 'Unistrut-type raceway requirements.' },
    { id: '386', title: 'Article 386 - Surface Metal Raceways', description: 'Wiremold-type surface raceway requirements.' },
    { id: '388', title: 'Article 388 - Surface Nonmetallic Raceways', description: 'Plastic surface raceway requirements.' },
    { id: '390', title: 'Article 390 - Underfloor Raceways', description: 'Requirements for underfloor raceway systems.' },
    { id: '392', title: 'Article 392 - Cable Trays', description: 'Cable tray installation, fill, and grounding.' },
    { id: '393', title: 'Article 393 - Low-Voltage Suspended Ceiling Power Distribution', description: 'Class 2 power distribution in suspended ceilings.' },
    { id: '394', title: 'Article 394 - Concealed Knob-and-Tube Wiring', description: 'Historical wiring method requirements.' },
    { id: '396', title: 'Article 396 - Messenger-Supported Wiring', description: 'Aerial cable support requirements.' },
    { id: '398', title: 'Article 398 - Open Wiring on Insulators', description: 'Requirements for open wiring installations.' },
    { id: '399', title: 'Article 399 - Outdoor Overhead Conductors Over 1000 Volts', description: 'High voltage overhead conductor requirements.' },
  ],
  'Chapter 4 - Equipment for General Use': [
    { id: '400', title: 'Article 400 - Flexible Cords and Cables', description: 'Flexible cord types, ampacities, and uses permitted/not permitted.' },
    { id: '402', title: 'Article 402 - Fixture Wires', description: 'Fixture wire types and applications.' },
    { id: '404', title: 'Article 404 - Switches', description: 'Switch ratings, installation, and grounding requirements.' },
    { id: '406', title: 'Article 406 - Receptacles, Cord Connectors, and Attachment Plugs', description: 'Receptacle ratings, GFCI requirements, and tamper-resistant requirements.' },
    { id: '408', title: 'Article 408 - Switchboards, Switchgear, and Panelboards', description: 'Panel installation, clearances, and circuit directory requirements.' },
    { id: '409', title: 'Article 409 - Industrial Control Panels', description: 'Requirements for factory-built control panels.' },
    { id: '410', title: 'Article 410 - Luminaires, Lampholders, and Lamps', description: 'Lighting fixture installation, support, and clearances.' },
    { id: '411', title: 'Article 411 - Low-Voltage Lighting', description: 'Requirements for low-voltage lighting systems (30V or less).' },
    { id: '422', title: 'Article 422 - Appliances', description: 'Appliance installation, disconnects, and overcurrent protection.' },
    { id: '424', title: 'Article 424 - Fixed Electric Space-Heating Equipment', description: 'Electric heater installation and control requirements.' },
    { id: '425', title: 'Article 425 - Fixed Resistance and Electrode Industrial Process Heating Equipment', description: 'Industrial heating equipment requirements.' },
    { id: '426', title: 'Article 426 - Fixed Outdoor Electric Deicing and Snow-Melting Equipment', description: 'Heat trace and snow melting system requirements.' },
    { id: '427', title: 'Article 427 - Fixed Electric Heating Equipment for Pipelines and Vessels', description: 'Heat trace requirements for pipes and tanks.' },
    { id: '430', title: 'Article 430 - Motors, Motor Circuits, and Controllers', description: 'Motor installation, protection, conductors, and disconnects. Critical article.' },
    { id: '440', title: 'Article 440 - Air-Conditioning and Refrigeration Equipment', description: 'HVAC equipment installation, disconnects, and protection.' },
    { id: '445', title: 'Article 445 - Generators', description: 'Generator installation, conductors, and disconnects.' },
    { id: '450', title: 'Article 450 - Transformers and Transformer Vaults', description: 'Transformer installation, overcurrent protection, and vault requirements.' },
    { id: '455', title: 'Article 455 - Phase Converters', description: 'Phase converter installation requirements.' },
    { id: '460', title: 'Article 460 - Capacitors', description: 'Capacitor installation, discharge, and overcurrent protection.' },
    { id: '470', title: 'Article 470 - Resistors and Reactors', description: 'Requirements for resistors and reactors.' },
    { id: '480', title: 'Article 480 - Storage Batteries', description: 'Battery installation, ventilation, and disconnects.' },
    { id: '490', title: 'Article 490 - Equipment Over 1000 Volts', description: 'High voltage equipment installation requirements.' },
  ],
  'Chapter 5 - Special Occupancies': [
    { id: '500', title: 'Article 500 - Hazardous (Classified) Locations, Classes I, II, and III', description: 'Classification of hazardous locations and general requirements.' },
    { id: '501', title: 'Article 501 - Class I Locations', description: 'Flammable gases and vapors - wiring and equipment.' },
    { id: '502', title: 'Article 502 - Class II Locations', description: 'Combustible dust - wiring and equipment.' },
    { id: '503', title: 'Article 503 - Class III Locations', description: 'Ignitable fibers and flyings - wiring and equipment.' },
    { id: '504', title: 'Article 504 - Intrinsically Safe Systems', description: 'Low-energy systems in hazardous locations.' },
    { id: '505', title: 'Article 505 - Zone 0, 1, and 2 Locations', description: 'IEC zone classification system for Class I locations.' },
    { id: '506', title: 'Article 506 - Zone 20, 21, and 22 Locations', description: 'IEC zone classification for combustible dust.' },
    { id: '510', title: 'Article 510 - Hazardous (Classified) Locations - Specific', description: 'General provisions for specific hazardous locations.' },
    { id: '511', title: 'Article 511 - Commercial Garages, Repair and Storage', description: 'Auto repair shop and parking garage requirements.' },
    { id: '513', title: 'Article 513 - Aircraft Hangars', description: 'Aircraft hangar electrical requirements.' },
    { id: '514', title: 'Article 514 - Motor Fuel Dispensing Facilities', description: 'Gas station and fueling facility requirements.' },
    { id: '515', title: 'Article 515 - Bulk Storage Plants', description: 'Fuel storage facility requirements.' },
    { id: '516', title: 'Article 516 - Spray Application, Dipping, Coating, and Printing', description: 'Paint booth and finishing area requirements.' },
    { id: '517', title: 'Article 517 - Health Care Facilities', description: 'Hospital and medical facility requirements. Critical article.' },
    { id: '518', title: 'Article 518 - Assembly Occupancies', description: 'Requirements for places of assembly (theaters, churches, etc.).' },
    { id: '520', title: 'Article 520 - Theaters, Audience Areas, and Similar Locations', description: 'Stage lighting and theater electrical requirements.' },
    { id: '522', title: 'Article 522 - Control Systems for Permanent Amusement Attractions', description: 'Theme park ride control requirements.' },
    { id: '525', title: 'Article 525 - Carnivals, Circuses, Fairs, and Similar Events', description: 'Temporary event electrical requirements.' },
    { id: '530', title: 'Article 530 - Motion Picture and Television Studios', description: 'Film and TV studio electrical requirements.' },
    { id: '540', title: 'Article 540 - Motion Picture Projection Rooms', description: 'Movie projection room requirements.' },
    { id: '545', title: 'Article 545 - Manufactured Buildings', description: 'Modular building electrical requirements.' },
    { id: '547', title: 'Article 547 - Agricultural Buildings', description: 'Farm building electrical requirements.' },
    { id: '550', title: 'Article 550 - Mobile Homes, Manufactured Homes, and Mobile Home Parks', description: 'Mobile home electrical requirements.' },
    { id: '551', title: 'Article 551 - Recreational Vehicles and Recreational Vehicle Parks', description: 'RV and RV park electrical requirements.' },
    { id: '552', title: 'Article 552 - Park Trailers', description: 'Park model trailer requirements.' },
    { id: '553', title: 'Article 553 - Floating Buildings', description: 'Houseboat and floating structure requirements.' },
    { id: '555', title: 'Article 555 - Marinas, Boatyards, Floating Buildings, and Commercial/Noncommercial Docking', description: 'Marina and dock electrical requirements.' },
    { id: '557', title: 'Article 557 - Electric Vehicle Power Transfer Systems', description: 'Dynamic EV charging (while driving) requirements.' },
    { id: '558', title: 'Article 558 - Electric-Powered Industrial Trucks', description: 'Forklift charging requirements.' },
    { id: '590', title: 'Article 590 - Temporary Installations', description: 'Construction site temporary power requirements.' },
  ],
  'Chapter 6 - Special Equipment': [
    { id: '600', title: 'Article 600 - Electric Signs and Outline Lighting', description: 'Sign installation, disconnects, and wiring.' },
    { id: '604', title: 'Article 604 - Manufactured Wiring Systems', description: 'Plug-and-play modular wiring systems.' },
    { id: '605', title: 'Article 605 - Office Furnishings', description: 'Modular furniture electrical connections.' },
    { id: '610', title: 'Article 610 - Cranes and Hoists', description: 'Overhead crane electrical requirements.' },
    { id: '620', title: 'Article 620 - Elevators, Dumbwaiters, Escalators, Moving Walks, Platform and Stairway Chairlifts', description: 'Elevator electrical requirements.' },
    { id: '625', title: 'Article 625 - Electric Vehicle Power Transfer System', description: 'EV charging station installation requirements. Increasingly important.' },
    { id: '626', title: 'Article 626 - Electrified Truck Parking Spaces', description: 'Truck stop electrical requirements.' },
    { id: '630', title: 'Article 630 - Electric Welders', description: 'Welding equipment electrical requirements.' },
    { id: '635', title: 'Article 635 - Industrial Machinery', description: 'Industrial machine electrical requirements.' },
    { id: '640', title: 'Article 640 - Audio Signal Processing, Amplification, and Reproduction Equipment', description: 'Audio system installation requirements.' },
    { id: '645', title: 'Article 645 - Information Technology Equipment', description: 'Data center and computer room requirements.' },
    { id: '646', title: 'Article 646 - Modular Data Centers', description: 'Containerized data center requirements.' },
    { id: '647', title: 'Article 647 - Sensitive Electronic Equipment', description: 'Technical power systems (recording studios, etc.).' },
    { id: '650', title: 'Article 650 - Pipe Organs', description: 'Pipe organ electrical requirements.' },
    { id: '660', title: 'Article 660 - X-Ray Equipment', description: 'X-ray and imaging equipment requirements.' },
    { id: '665', title: 'Article 665 - Induction and Dielectric Heating Equipment', description: 'Industrial heating equipment requirements.' },
    { id: '668', title: 'Article 668 - Electrolytic Cells', description: 'Electroplating and electrolytic process requirements.' },
    { id: '669', title: 'Article 669 - Electroplating', description: 'Electroplating facility requirements.' },
    { id: '670', title: 'Article 670 - Industrial Machinery', description: 'Machine tool electrical requirements.' },
    { id: '675', title: 'Article 675 - Electrically Driven or Controlled Irrigation Machines', description: 'Center pivot irrigation system requirements.' },
    { id: '680', title: 'Article 680 - Swimming Pools, Fountains, and Similar Installations', description: 'Pool, spa, and fountain electrical requirements. Critical article.' },
    { id: '682', title: 'Article 682 - Natural and Artificially Made Bodies of Water', description: 'Lake and pond electrical requirements.' },
    { id: '685', title: 'Article 685 - Integrated Electrical Systems', description: 'Complex industrial electrical systems.' },
    { id: '690', title: 'Article 690 - Solar Photovoltaic (PV) Systems', description: 'Solar panel installation requirements. Increasingly important.' },
    { id: '691', title: 'Article 691 - Large-Scale PV Electric Supply Stations', description: 'Solar farm requirements.' },
    { id: '692', title: 'Article 692 - Fuel Cell Systems', description: 'Fuel cell installation requirements.' },
    { id: '694', title: 'Article 694 - Wind Electric Systems', description: 'Wind turbine electrical requirements.' },
    { id: '695', title: 'Article 695 - Fire Pumps', description: 'Fire pump installation and power supply requirements.' },
    { id: '700', title: 'Article 700 - Emergency Systems', description: 'Emergency power and lighting requirements.' },
    { id: '701', title: 'Article 701 - Legally Required Standby Systems', description: 'Code-required standby power systems.' },
    { id: '702', title: 'Article 702 - Optional Standby Systems', description: 'Optional backup power system requirements.' },
    { id: '705', title: 'Article 705 - Interconnected Electric Power Production Sources', description: 'Grid-tie and parallel generation requirements.' },
    { id: '706', title: 'Article 706 - Energy Storage Systems', description: 'Battery storage system requirements. Growing importance.' },
    { id: '708', title: 'Article 708 - Critical Operations Power Systems (COPS)', description: 'Mission critical facility requirements.' },
    { id: '710', title: 'Article 710 - Stand-Alone Systems', description: 'Off-grid electrical system requirements.' },
    { id: '712', title: 'Article 712 - Direct Current Microgrids', description: 'DC microgrid installation requirements.' },
    { id: '720', title: 'Article 720 - Circuits and Equipment Operating at Less Than 50 Volts', description: 'Low-voltage DC system requirements.' },
    { id: '722', title: 'Article 722 - Cables for Power-Limited Circuits', description: 'Requirements for Class 2 and Class 3 cables.' },
    { id: '724', title: 'Article 724 - Class 1, Class 2, and Class 3 Circuits', description: 'Low-voltage control circuit requirements.' },
    { id: '725', title: 'Article 725 - Remote-Control, Signaling, and Power-Limited Circuits', description: 'Control circuit and low-voltage wiring requirements.' },
    { id: '726', title: 'Article 726 - Power-Limited Fire Alarm Cables', description: 'Fire alarm cable requirements.' },
    { id: '727', title: 'Article 727 - Instrumentation Tray Cable', description: 'Process control cable requirements.' },
    { id: '728', title: 'Article 728 - Fire-Resistive Cable Systems', description: 'Fire-rated cable assembly requirements.' },
  ],
  'Chapter 7 - Special Conditions': [
    { id: '750', title: 'Article 750 - Energy Management Systems', description: 'Load management and demand response requirements.' },
    { id: '760', title: 'Article 760 - Fire Alarm Systems', description: 'Fire alarm circuit wiring and installation requirements.' },
    { id: '770', title: 'Article 770 - Optical Fiber Cables and Raceways', description: 'Fiber optic cable installation requirements.' },
  ],
  'Chapter 8 - Communications Systems': [
    { id: '800', title: 'Article 800 - Communications Circuits', description: 'Telephone, data, and communications wiring requirements.' },
    { id: '805', title: 'Article 805 - Communications Circuits - General Requirements', description: 'General requirements for all communications circuits.' },
    { id: '810', title: 'Article 810 - Radio and Television Equipment', description: 'Antenna installation and grounding requirements.' },
    { id: '820', title: 'Article 820 - Community Antenna Television and Radio Distribution Systems', description: 'CATV and cable TV installation requirements.' },
    { id: '830', title: 'Article 830 - Network-Powered Broadband Communications Systems', description: 'Powered broadband network requirements.' },
    { id: '840', title: 'Article 840 - Premises-Powered Broadband Communications Systems', description: 'Fiber to the home requirements.' },
  ],
  'Chapter 9 - Tables': [
    { id: 'Table 1', title: 'Table 1 - Percent of Cross Section of Conduit and Tubing for Conductors and Cables', description: 'Conduit fill percentages (40%, 53%, etc.).' },
    { id: 'Table 4', title: 'Table 4 - Dimensions and Percent Area of Conduit and Tubing', description: 'Conduit dimensions and areas.' },
    { id: 'Table 5', title: 'Table 5 - Dimensions of Insulated Conductors and Fixture Wires', description: 'Wire dimensions for conduit fill calculations.' },
    { id: 'Table 5A', title: 'Table 5A - Compact Aluminum Building Wire Nominal Dimensions', description: 'Compact aluminum conductor dimensions.' },
    { id: 'Table 8', title: 'Table 8 - Conductor Properties', description: 'DC resistance, stranding, and conductor properties.' },
    { id: 'Table 9', title: 'Table 9 - Alternating-Current Resistance and Reactance', description: 'AC impedance values for voltage drop calculations.' },
    { id: 'Table 10', title: 'Table 10 - Conductor Stranding', description: 'Standard stranding configurations.' },
    { id: 'Table 11(A)', title: 'Table 11(A) - Class 2 and Class 3 AC Power Source Limitations', description: 'Power limits for low-voltage circuits.' },
    { id: 'Table 11(B)', title: 'Table 11(B) - Class 2 and Class 3 DC Power Source Limitations', description: 'DC power limits for low-voltage circuits.' },
    { id: 'Table 12', title: 'Table 12 - PLFA Alternating-Current Power Source Limitations', description: 'Power-limited fire alarm power limits.' },
  ],
  'Annexes (Informative)': [
    { id: 'Annex A', title: 'Annex A - Product Safety Standards', description: 'Referenced product standards and testing requirements.' },
    { id: 'Annex B', title: 'Annex B - Application Information for Ampacity Calculation', description: 'Engineering method for ampacity calculations.' },
    { id: 'Annex C', title: 'Annex C - Conduit and Tubing Fill Tables for Conductors of the Same Size', description: 'Maximum conductors in various conduit sizes.' },
    { id: 'Annex D', title: 'Annex D - Examples', description: 'Load calculation examples for various occupancies.' },
    { id: 'Annex E', title: 'Annex E - Types of Construction', description: 'Building construction types reference.' },
    { id: 'Annex F', title: 'Annex F - Critical Operations Power Systems (COPS)', description: 'Availability and risk assessment guidance.' },
    { id: 'Annex G', title: 'Annex G - Supervisory Control and Data Acquisition (SCADA)', description: 'SCADA system considerations.' },
    { id: 'Annex H', title: 'Annex H - Administration and Enforcement', description: 'AHJ administration guidance.' },
    { id: 'Annex I', title: 'Annex I - Recommended Tightening Torque Tables', description: 'Torque values for electrical connections.' },
    { id: 'Annex J', title: 'Annex J - ADA Standards for Accessible Design', description: 'Accessibility requirements reference.' },
  ],
};

// Icon mapping for chapters
const chapterIcons = {
  'Chapter 1 - General': Book,
  'Chapter 2 - Wiring and Protection': Shield,
  'Chapter 3 - Wiring Methods and Materials': Cable,
  'Chapter 4 - Equipment for General Use': Settings,
  'Chapter 5 - Special Occupancies': Building2,
  'Chapter 6 - Special Equipment': Zap,
  'Chapter 7 - Special Conditions': AlertTriangle,
  'Chapter 8 - Communications Systems': Radio,
  'Chapter 9 - Tables': FileText,
  'Annexes (Informative)': Book,
};

// Chapter colors
const chapterColors = {
  'Chapter 1 - General': '#6366f1',
  'Chapter 2 - Wiring and Protection': '#ef4444',
  'Chapter 3 - Wiring Methods and Materials': '#f59e0b',
  'Chapter 4 - Equipment for General Use': '#10b981',
  'Chapter 5 - Special Occupancies': '#8b5cf6',
  'Chapter 6 - Special Equipment': '#3b82f6',
  'Chapter 7 - Special Conditions': '#ec4899',
  'Chapter 8 - Communications Systems': '#14b8a6',
  'Chapter 9 - Tables': '#6b7280',
  'Annexes (Informative)': '#78716c',
};

const CodeMenu = ({ 
  isDarkMode = false, 
  searchQuery = '', 
  onSelectArticle,
  colors 
}) => {
  // Filter articles based on search query
  const filterArticles = () => {
    if (!searchQuery.trim()) {
      return necArticles;
    }

    const query = searchQuery.toLowerCase();
    const filtered = {};

    Object.entries(necArticles).forEach(([chapter, articles]) => {
      const matchingArticles = articles.filter(article => 
        article.id.toLowerCase().includes(query) ||
        article.title.toLowerCase().includes(query) ||
        article.description.toLowerCase().includes(query)
      );

      if (matchingArticles.length > 0) {
        filtered[chapter] = matchingArticles;
      }
    });

    return filtered;
  };

  const filteredArticles = filterArticles();
  const chapters = Object.keys(filteredArticles);

  if (chapters.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.cardBg, borderColor: colors.border }]}>
        <Book size={48} color={colors.subtext} />
        <Text style={[styles.emptyTitle, { color: colors.text }]}>No Results Found</Text>
        <Text style={[styles.emptyText, { color: colors.subtext }]}>
          Try searching for an article number (e.g., "250") or topic (e.g., "grounding")
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Results count when searching */}
      {searchQuery.trim() && (
        <Text style={[styles.resultsCount, { color: colors.subtext }]}>
          {Object.values(filteredArticles).flat().length} article(s) found
        </Text>
      )}

      {chapters.map((chapter) => {
        const ChapterIcon = chapterIcons[chapter] || Book;
        const chapterColor = chapterColors[chapter] || '#6b7280';
        const articles = filteredArticles[chapter];

        return (
          <View key={chapter} style={styles.chapterSection}>
            {/* Chapter Header */}
            <View style={[styles.chapterHeader, { backgroundColor: `${chapterColor}15` }]}>
              <ChapterIcon size={18} color={chapterColor} />
              <Text style={[styles.chapterTitle, { color: chapterColor }]}>
                {chapter}
              </Text>
            </View>

            {/* Articles */}
            {articles.map((article, index) => (
              <TouchableOpacity
                key={article.id}
                onPress={() => onSelectArticle?.(article)}
                style={[
                  styles.articleCard,
                  { 
                    backgroundColor: colors.cardBg,
                    borderColor: colors.border,
                    borderBottomWidth: index === articles.length - 1 ? 1 : 0,
                  }
                ]}
                activeOpacity={0.7}
              >
                <View style={styles.articleContent}>
                  <Text style={[styles.articleTitle, { color: colors.text }]}>
                    {article.title}
                  </Text>
                  <Text style={[styles.articleDescription, { color: colors.subtext }]} numberOfLines={2}>
                    {article.description}
                  </Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        );
      })}

      {/* Footer note */}
      <View style={styles.footer}>
        <Text style={[styles.footerText, { color: colors.subtext }]}>
          Based on NEC 2023. Always verify with your local code edition.
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 16,
  },
  resultsCount: {
    fontSize: 13,
    marginBottom: 4,
  },
  chapterSection: {
    marginBottom: 8,
  },
  chapterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  chapterTitle: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  articleCard: {
    borderWidth: 1,
    borderBottomWidth: 0,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  articleContent: {
    gap: 4,
  },
  articleTitle: {
    fontSize: 14,
    fontWeight: '600',
  },
  articleDescription: {
    fontSize: 12,
    lineHeight: 18,
  },
  emptyContainer: {
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    paddingHorizontal: 24,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
  },
  footer: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    fontStyle: 'italic',
  },
});

export default CodeMenu;