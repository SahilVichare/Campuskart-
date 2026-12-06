export interface DegreeGroup {
  id: string;
  discipline: string;
  bgColor: string;
  degrees: string[];
}

export const DEGREE_GROUPS: DegreeGroup[] = [
  {
    id: 'engineering',
    discipline: 'Engineering',
    bgColor: '#EAE6F3',
    degrees: [
      'B.Tech.',
      'B.E.',
      'Computer Engineering',
      'Electronics and Communication',
      'Mechanical Engineering',
      'Civil Engineering',
      'Information Technology',
    ],
  },
  {
    id: 'science',
    discipline: 'Science',
    bgColor: '#DCF0DA',
    degrees: [
      'B.Sc. Data Science',
      'M.Sc. Data Science',
      'B.Sc. Computer Science',
      'B.Sc. IT',
      'B.Sc. Physics',
      'B.Sc. Chemistry',
      'Biotechnology',
    ],
  },
  {
    id: 'computer-applications',
    discipline: 'Computer Applications',
    bgColor: '#FAF0CA',
    degrees: ['BCA', 'MCA'],
  },
  {
    id: 'management',
    discipline: 'Management',
    bgColor: '#FBE9DE',
    degrees: ['BBA', 'MBA', 'BMS', 'Commerce'],
  },
  {
    id: 'law',
    discipline: 'Law',
    bgColor: '#EFE9DE',
    degrees: ['LLB', 'BA LLB', 'BBA LLB'],
  },
  {
    id: 'architecture-design',
    discipline: 'Architecture & Design',
    bgColor: '#F8E2E4',
    degrees: ['Architecture', 'Fashion Design', 'Interior Design', 'Graphic Design'],
  },
  {
    id: 'media-film',
    discipline: 'Media & Film',
    bgColor: '#E3F2E1',
    degrees: ['Film Studies', 'Mass Media', 'Photography', 'Animation'],
  },
];

export const ALL_DEGREES: string[] = DEGREE_GROUPS.flatMap((g) => g.degrees);
