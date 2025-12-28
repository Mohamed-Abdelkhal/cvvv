
export interface CVSectionItem {
  id: string;
  date: string;
  title: string;
  description: string;
  bullets: string[];
}

export interface CVSection {
  id: string;
  title: string;
  items: CVSectionItem[];
}

export interface SkillGroup {
  id: string;
  title: string;
  items: string[];
}

export interface PersonalData {
  gender: string;
  maritalStatus: string;
  dateOfBirth: string;
}

export interface FrameConfig {
  enabled: boolean;
  thickness: number; 
  offset: number;    
}

export interface StyleConfig {
  template?: 'classic' | 'modern' | 'creative';
  primaryColor: string;
  fontFamily: string;
  fontSize: number;
  headerAlignment: 'left' | 'center' | 'right';
  sectionStyle: 'filled' | 'underlined' | 'minimal';
}

export interface CVData {
  name: string;
  professionalTitle: string;
  photo?: string; 
  showPhoto: boolean;
  governorate: string;
  country: string;
  email: string;
  mobile: string;
  mobile2?: string;
  linkedin?: string;
  sections: CVSection[];
  skills: SkillGroup[];
  personalData: PersonalData;
  frameConfig: FrameConfig;
  styleConfig: StyleConfig;
  layoutOrder: string[]; 
}
