import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Crown, Lock, Beaker, Atom, Dna, Calculator, Search, Filter, Globe, Zap, Waves, Microscope, Rocket, TestTube, Scale, Shapes, X } from 'lucide-react';

interface PhETSimulationProps {
  isPremiumUser: boolean;
}

interface Simulation {
  id: number;
  title: string;
  description: string;
  url: string;
  subject: string;
  gradeLevel: string;
  icon: any;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
}

const subjects = ['All', 'Physics', 'Chemistry', 'Biology', 'Math'];
const gradeLevels = ['All', '6-8', '9-10', '11-12'];
const difficulties = ['All', 'Beginner', 'Intermediate', 'Advanced'];

const simulations: Simulation[] = [
  {
    id: 1,
    title: 'Forces and Motion: Basics',
    description: 'Explore fundamental concepts of forces and motion through interactive experiments.',
    url: 'https://phet.colorado.edu/sims/html/forces-and-motion-basics/latest/forces-and-motion-basics_en.html',
    subject: 'Physics',
    gradeLevel: '6-8',
    icon: Atom,
    difficulty: 'Beginner'
  },
  {
    id: 2,
    title: 'Gravity and Orbits',
    description: 'Discover how gravity shapes the orbits of planets and celestial bodies.',
    url: 'https://phet.colorado.edu/sims/html/gravity-and-orbits/latest/gravity-and-orbits_en.html',
    subject: 'Physics',
    gradeLevel: '9-10',
    icon: Globe,
    difficulty: 'Intermediate'
  },
  {
    id: 3,
    title: 'States of Matter',
    description: 'Investigate different states of matter and phase transitions.',
    url: 'https://phet.colorado.edu/sims/html/states-of-matter/latest/states-of-matter_en.html',
    subject: 'Chemistry',
    gradeLevel: '9-10',
    icon: TestTube,
    difficulty: 'Intermediate'
  },
  {
    id: 4,
    title: 'Area Builder',
    description: 'Learn about area and spatial reasoning through interactive building.',
    url: 'https://phet.colorado.edu/sims/html/area-builder/latest/area-builder_en.html',
    subject: 'Math',
    gradeLevel: '6-8',
    icon: Shapes,
    difficulty: 'Beginner'
  },
  {
    id: 5,
    title: 'Circuit Construction Kit: DC',
    description: 'Build and test DC circuits with various components.',
    url: 'https://phet.colorado.edu/sims/html/circuit-construction-kit-dc/latest/circuit-construction-kit-dc_en.html',
    subject: 'Physics',
    gradeLevel: '9-10',
    icon: Zap,
    difficulty: 'Advanced'
  },
  {
    id: 6,
    title: 'Build a Molecule',
    description: 'Create molecules and learn about chemical bonding.',
    url: 'https://phet.colorado.edu/sims/html/build-a-molecule/latest/build-a-molecule_en.html',
    subject: 'Chemistry',
    gradeLevel: '9-10',
    icon: TestTube,
    difficulty: 'Intermediate'
  },
  {
    id: 7,
    title: 'Balancing Chemical Equations',
    description: 'Practice balancing chemical equations with visual feedback.',
    url: 'https://phet.colorado.edu/sims/html/balancing-chemical-equations/latest/balancing-chemical-equations_en.html',
    subject: 'Chemistry',
    gradeLevel: '9-10',
    icon: Scale,
    difficulty: 'Advanced'
  },
  {
    id: 8,
    title: 'Fractions Intro',
    description: 'Learn about fractions through interactive visualizations.',
    url: 'https://phet.colorado.edu/sims/html/fractions-intro/latest/fractions-intro_en.html',
    subject: 'Math',
    gradeLevel: '6-8',
    icon: Calculator,
    difficulty: 'Beginner'
  },
  {
    id: 9,
    title: 'Projectile Motion',
    description: 'Explore the physics of projectile motion and trajectories.',
    url: 'https://phet.colorado.edu/sims/html/projectile-motion/latest/projectile-motion_en.html',
    subject: 'Physics',
    gradeLevel: '11-12',
    icon: Rocket,
    difficulty: 'Advanced'
  },
  {
    id: 10,
    title: 'Energy Skate Park',
    description: 'Learn about energy conservation through skateboarding simulations.',
    url: 'https://phet.colorado.edu/sims/html/energy-skate-park/latest/energy-skate-park_en.html',
    subject: 'Physics',
    gradeLevel: '9-10',
    icon: Waves,
    difficulty: 'Intermediate'
  },
  {
    id: 11,
    title: 'Acid-Base Solutions',
    description: 'Investigate acid-base chemistry and pH levels.',
    url: 'https://phet.colorado.edu/sims/html/acid-base-solutions/latest/acid-base-solutions_en.html',
    subject: 'Chemistry',
    gradeLevel: '11-12',
    icon: TestTube,
    difficulty: 'Advanced'
  },
  {
    id: 12,
    title: 'Natural Selection',
    description: 'Study evolution and natural selection processes.',
    url: 'https://phet.colorado.edu/sims/html/natural-selection/latest/natural-selection_en.html',
    subject: 'Biology',
    gradeLevel: '11-12',
    icon: Dna,
    difficulty: 'Advanced'
  }
];

const PhETSimulation: React.FC<PhETSimulationProps> = ({ isPremiumUser }) => {
  const navigate = useNavigate();
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [selectedGrade, setSelectedGrade] = useState('All');
  const [selectedDifficulty, setSelectedDifficulty] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSimulation, setActiveSimulation] = useState<Simulation | null>(null);

  const filteredSimulations = simulations.filter(sim => {
    const matchesSubject = selectedSubject === 'All' || sim.subject === selectedSubject;
    const matchesGrade = selectedGrade === 'All' || sim.gradeLevel === selectedGrade;
    const matchesDifficulty = selectedDifficulty === 'All' || sim.difficulty === selectedDifficulty;
    const matchesSearch = sim.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         sim.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSubject && matchesGrade && matchesDifficulty && matchesSearch;
  });

  // Modal for preview
  const closeModal = () => setActiveSimulation(null);

  if (!isPremiumUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800 text-gray-900 dark:text-white py-24 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-4xl font-extrabold sm:text-5xl text-gray-900 dark:text-white">
              Virtual Lab
            </h2>
            <p className="mt-4 text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
              Access interactive science and math simulations for all students.
            </p>
          </motion.div>
        </div>
        {/* Filter Bar - Card Style */}
        <div className="mb-12 flex flex-wrap justify-center gap-6 w-full">
          {/* Subject Filter */}
          <div className="bg-white/90 dark:bg-gray-900/90 border border-gray-200 dark:border-gray-800 rounded-xl shadow-md px-6 py-4 flex flex-col items-center min-w-[180px]">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 tracking-wide uppercase">Subject</span>
            <div className="flex flex-wrap gap-2 justify-center">
              {subjects.map((subject) => (
                <button
                  key={subject}
                  onClick={() => setSelectedSubject(subject)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm border ${
                    selectedSubject === subject
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white border-blue-500 scale-105 shadow-lg'
                      : 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900'
                  }`}
                >
                  {subject}
                </button>
              ))}
            </div>
          </div>
          {/* Grade Level Filter */}
          <div className="bg-white/90 dark:bg-gray-900/90 border border-gray-200 dark:border-gray-800 rounded-xl shadow-md px-6 py-4 flex flex-col items-center min-w-[180px]">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 tracking-wide uppercase">Grade</span>
            <div className="flex flex-wrap gap-2 justify-center">
              {gradeLevels.map((grade) => (
                <button
                  key={grade}
                  onClick={() => setSelectedGrade(grade)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm border ${
                    selectedGrade === grade
                      ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white border-purple-500 scale-105 shadow-lg'
                      : 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-purple-50 dark:hover:bg-purple-900'
                  }`}
                >
                  {grade === 'All' ? 'All Grades' : `Grades ${grade}`}
                </button>
              ))}
            </div>
          </div>
          {/* Difficulty Filter */}
          <div className="bg-white/90 dark:bg-gray-900/90 border border-gray-200 dark:border-gray-800 rounded-xl shadow-md px-6 py-4 flex flex-col items-center min-w-[180px]">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 tracking-wide uppercase">Difficulty</span>
            <div className="flex flex-wrap gap-2 justify-center">
              {difficulties.map((difficulty) => (
                <button
                  key={difficulty}
                  onClick={() => setSelectedDifficulty(difficulty)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all shadow-sm border ${
                    selectedDifficulty === difficulty
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-500 scale-105 shadow-lg'
                      : 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-amber-50 dark:hover:bg-amber-900'
                  }`}
                >
                  {difficulty}
                </button>
              ))}
            </div>
          </div>
          {/* Search Bar */}
          <div className="bg-white/90 dark:bg-gray-900/90 border border-gray-200 dark:border-gray-800 rounded-xl shadow-md px-6 py-4 flex flex-col items-center min-w-[220px]">
            <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 tracking-wide uppercase">Search</span>
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" />
              <input
                type="text"
                placeholder="Search simulations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-gray-800/80 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent shadow-sm"
              />
            </div>
          </div>
        </div>
        {/* Simulations Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {filteredSimulations.map((sim, idx) => (
            <motion.div
              key={sim.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08 }}
              className={`relative bg-white/70 dark:bg-gray-800/70 rounded-2xl overflow-hidden shadow-xl border border-gray-100 dark:border-gray-700 transition-all duration-300 group hover:shadow-2xl hover:scale-[1.03] backdrop-blur-lg cursor-pointer`}
              onClick={() => setActiveSimulation(sim)}
            >
              <div className="absolute inset-0 bg-gradient-to-t from-blue-200/30 via-transparent to-transparent dark:from-blue-900/20 pointer-events-none" />
              <div className="relative z-10 flex flex-col items-center px-6 py-8 md:px-8 md:py-10">
                <motion.div whileHover={{ rotate: 8, scale: 1.15 }} className="mb-4">
                  <sim.icon className="w-14 h-14 text-amber-500 drop-shadow-lg" />
                </motion.div>
                <h3 className="text-lg font-semibold mb-2 text-gray-900 dark:text-white text-center">{sim.title}</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm text-center">{sim.description}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2 justify-center">
                  <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-full text-xs">
                    {sim.subject}
                  </span>
                  <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200 rounded-full text-xs">
                    Grades {sim.gradeLevel}
                  </span>
                  <span className="px-2 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 rounded-full text-xs">
                    {sim.difficulty}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        {/* Modal Preview */}
        <AnimatePresence>
          {activeSimulation && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-lg"
              onClick={closeModal}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-6xl w-full mx-2 md:mx-8 p-4 md:p-10"
                onClick={e => e.stopPropagation()}
              >
                <button
                  className="absolute top-4 right-4 text-gray-500 hover:text-red-500"
                  onClick={closeModal}
                  aria-label="Close preview"
                >
                  <X className="w-6 h-6" />
                </button>
                <div className="flex flex-col items-center">
                  <activeSimulation.icon className="w-14 h-14 text-amber-500 mb-4" />
                  <h3 className="text-2xl font-bold mb-2 text-gray-900 dark:text-white text-center">{activeSimulation.title}</h3>
                  <p className="text-gray-600 dark:text-gray-300 mb-4 text-center">{activeSimulation.description}</p>
                  <div className="flex flex-wrap items-center gap-2 mb-6 justify-center">
                    <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200 rounded-full text-sm">
                      {activeSimulation.subject}
                    </span>
                    <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-800 dark:text-purple-200 rounded-full text-sm">
                      Grades {activeSimulation.gradeLevel}
                    </span>
                    <span className="px-3 py-1 bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-200 rounded-full text-sm">
                      {activeSimulation.difficulty}
                    </span>
                  </div>
                  <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden flex justify-center items-center" style={{ minHeight: '480px' }}>
                    <iframe
                      src={activeSimulation.url}
                      className="w-full h-[60vh] md:h-[70vh] border-0 rounded-lg"
                      title={activeSimulation.title}
                      allowFullScreen
                      style={{ minHeight: 480, maxHeight: 700 }}
                    />
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default PhETSimulation; 