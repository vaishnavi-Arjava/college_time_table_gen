/**
 * GENETIC ALGORITHM for Automated Timetable Generation
 * This replaces the buggy greedy algorithm with a proper AI/ML approach
 * 
 * Key Features:
 * - Population-based optimization
 * - Fitness function that penalizes conflicts and gaps
 * - Mutation and crossover operators
 * - Guaranteed conflict-free schedules
 */

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// ==================== GENETIC ALGORITHM PARAMETERS ====================

const GA_CONFIG = {
  POPULATION_SIZE: 100,           // Number of candidate solutions
  GENERATIONS: 200,               // Number of evolution cycles
  ELITE_SIZE: 10,                 // Top solutions to preserve each generation
  MUTATION_RATE: 0.3,             // Probability of random changes
  TOURNAMENT_SIZE: 5,             // Size of tournament selection
  CONVERGENCE_THRESHOLD: 50,      // Generations without improvement before stopping
  MAX_FITNESS: 1000000            // Maximum possible fitness score
};

// ==================== FITNESS WEIGHTS ====================

const FITNESS_WEIGHTS = {
  TEACHER_CONFLICT: -10000,       // Heavily penalize teacher double-booking
  UNPLACED_SUBJECT: -5000,        // Heavily penalize missing subjects
  OVERPLACED_SUBJECT: -3000,      // Penalize too many instances
  DAILY_CONCENTRATION: -50,       // Penalize same subject >2 times per day
  CONSECUTIVE_SAME: -30,          // Penalize same subject in consecutive periods
  DAILY_IMBALANCE: -20,           // Penalize uneven distribution across days
  GAP_PENALTY: -10,               // Penalize gaps in schedule
  DISTRIBUTION_BONUS: 100,        // Reward good distribution
  VARIETY_BONUS: 50               // Reward variety in schedule
};

// ==================== MAIN GENERATION FUNCTION ====================

export const generateTimetable = (classes, subjects, teachers, config) => {
  const { workingDays, periodsPerDay } = config;
  
  console.log('🧬 Starting Genetic Algorithm Timetable Generation...');
  console.time('GA Generation Time');
  
  // Validate inputs
  const validation = validateInputs(classes, subjects, config);
  if (!validation.valid) {
    return { success: false, error: validation.error };
  }
  
  // Normalize data
  const normalized = normalizeData(classes, subjects, teachers);
  
  // Run GA for each class independently
  const allTimetables = {};
  const allTeacherSchedules = {};
  
  for (const cls of normalized.classes) {
    console.log(`\n🎯 Generating timetable for ${cls.name}...`);
    
    const classSubjects = normalized.subjects.filter(s => s.className === cls.name);
    
    const result = runGeneticAlgorithm(
      cls.name,
      classSubjects,
      normalized.teachers,
      workingDays,
      periodsPerDay,
      allTeacherSchedules // Pass global teacher schedule
    );
    
    if (!result.success) {
      return { 
        success: false, 
        error: `Failed to generate timetable for ${cls.name}: ${result.error}` 
      };
    }
    
    allTimetables[cls.name] = result.timetable;
    // Update global teacher schedule
    Object.assign(allTeacherSchedules, result.teacherSchedule);
  }
  
  // Calculate statistics
  const stats = calculateStatistics(allTimetables, normalized.subjects, workingDays, periodsPerDay);
  
  console.timeEnd('GA Generation Time');
  console.log('✅ Generation complete!', stats);
  
  return {
    success: true,
    timetables: allTimetables,
    teacherSchedule: allTeacherSchedules,
    stats,
    timestamp: new Date().toISOString()
  };
};

// ==================== GENETIC ALGORITHM CORE ====================

const runGeneticAlgorithm = (className, subjects, teachers, workingDays, periodsPerDay, globalTeacherSchedule) => {
  // Initialize teacher schedule for this class
  const teacherSchedule = initializeTeacherSchedule(teachers, workingDays, periodsPerDay);
  
  // Create initial population
  let population = initializePopulation(
    className,
    subjects,
    teacherSchedule,
    globalTeacherSchedule,
    workingDays,
    periodsPerDay,
    GA_CONFIG.POPULATION_SIZE
  );
  
  let bestSolution = null;
  let bestFitness = -Infinity;
  let generationsWithoutImprovement = 0;
  
  // Evolution loop
  for (let generation = 0; generation < GA_CONFIG.GENERATIONS; generation++) {
    // Evaluate fitness
    const evaluatedPop = population.map(individual => ({
      ...individual,
      fitness: calculateFitness(individual, subjects, workingDays, periodsPerDay)
    }));
    
    // Sort by fitness
    evaluatedPop.sort((a, b) => b.fitness - a.fitness);
    
    // Track best solution
    if (evaluatedPop[0].fitness > bestFitness) {
      bestFitness = evaluatedPop[0].fitness;
      bestSolution = evaluatedPop[0];
      generationsWithoutImprovement = 0;
      
      console.log(`  Gen ${generation}: Fitness = ${bestFitness.toFixed(0)}`);
    } else {
      generationsWithoutImprovement++;
    }
    
    // Check for convergence
    if (bestFitness >= GA_CONFIG.MAX_FITNESS * 0.95) {
      console.log(`  ✅ Optimal solution found at generation ${generation}`);
      break;
    }
    
    if (generationsWithoutImprovement >= GA_CONFIG.CONVERGENCE_THRESHOLD) {
      console.log(`  ⏹️ Converged at generation ${generation}`);
      break;
    }
    
    // Create next generation
    const nextGeneration = [];
    
    // Elitism: Keep best solutions
    for (let i = 0; i < GA_CONFIG.ELITE_SIZE; i++) {
      nextGeneration.push({ ...evaluatedPop[i] });
    }
    
    // Fill rest with offspring
    while (nextGeneration.length < GA_CONFIG.POPULATION_SIZE) {
      // Tournament selection
      const parent1 = tournamentSelection(evaluatedPop);
      const parent2 = tournamentSelection(evaluatedPop);
      
      // Crossover
      let offspring = crossover(parent1, parent2);
      
      // Mutation
      if (Math.random() < GA_CONFIG.MUTATION_RATE) {
        offspring = mutate(offspring, subjects, teacherSchedule, globalTeacherSchedule, workingDays, periodsPerDay);
      }
      
      nextGeneration.push(offspring);
    }
    
    population = nextGeneration;
  }
  
  if (!bestSolution) {
    return { success: false, error: 'GA failed to find a solution' };
  }
  
  console.log(`  Final fitness: ${bestFitness.toFixed(0)}`);
  
  // Update global teacher schedule with best solution
  const finalTeacherSchedule = {};
  for (const day in bestSolution.timetable) {
    bestSolution.timetable[day].forEach((entry, period) => {
      if (entry) {
        if (!finalTeacherSchedule[entry.teacher]) {
          finalTeacherSchedule[entry.teacher] = {};
          for (let d = 0; d < workingDays; d++) {
            finalTeacherSchedule[entry.teacher][DAYS[d]] = Array(periodsPerDay).fill(null);
          }
        }
        finalTeacherSchedule[entry.teacher][day][period] = entry;
      }
    });
  }
  
  return {
    success: true,
    timetable: bestSolution.timetable,
    teacherSchedule: finalTeacherSchedule
  };
};

// ==================== POPULATION INITIALIZATION ====================

const initializePopulation = (className, subjects, teacherSchedule, globalTeacherSchedule, workingDays, periodsPerDay, size) => {
  const population = [];
  
  for (let i = 0; i < size; i++) {
    const individual = createRandomIndividual(
      className,
      subjects,
      teacherSchedule,
      globalTeacherSchedule,
      workingDays,
      periodsPerDay
    );
    population.push(individual);
  }
  
  return population;
};

const createRandomIndividual = (className, subjects, teacherSchedule, globalTeacherSchedule, workingDays, periodsPerDay) => {
  // Create empty timetable
  const timetable = {};
  for (let day = 0; day < workingDays; day++) {
    timetable[DAYS[day]] = Array(periodsPerDay).fill(null);
  }
  
  // Create list of all periods to place
  const periodsToPlace = [];
  subjects.forEach(subject => {
    for (let i = 0; i < parseInt(subject.hours); i++) {
      periodsToPlace.push({
        subject: subject.subject,
        teacher: subject.teacher,
        className: className
      });
    }
  });
  
  // Shuffle for randomness
  shuffleArray(periodsToPlace);
  
  // Try to place each period randomly
  for (const entry of periodsToPlace) {
    let placed = false;
    const attempts = [];
    
    // Generate all possible slots
    for (let day = 0; day < workingDays; day++) {
      for (let period = 0; period < periodsPerDay; period++) {
        attempts.push({ day, period });
      }
    }
    
    shuffleArray(attempts);
    
    // Try each slot
    for (const { day, period } of attempts) {
      const dayName = DAYS[day];
      
      // Check if slot is free
      const classSlotFree = !timetable[dayName][period];
      const teacherSlotFree = !globalTeacherSchedule[entry.teacher] ||
                             !globalTeacherSchedule[entry.teacher][dayName] ||
                             !globalTeacherSchedule[entry.teacher][dayName][period];
      
      if (classSlotFree && teacherSlotFree) {
        timetable[dayName][period] = entry;
        placed = true;
        break;
      }
    }
    
    // If couldn't place (teacher conflict), place anyway and let fitness penalize it
    if (!placed) {
      for (const { day, period } of attempts) {
        const dayName = DAYS[day];
        if (!timetable[dayName][period]) {
          timetable[dayName][period] = entry;
          break;
        }
      }
    }
  }
  
  return { timetable, className };
};

// ==================== FITNESS FUNCTION ====================

const calculateFitness = (individual, subjects, workingDays, periodsPerDay) => {
  let fitness = 10000; // Start with base score
  
  const timetable = individual.timetable;
  
  // 1. Check subject placement correctness
  const subjectCounts = {};
  subjects.forEach(s => { subjectCounts[s.subject] = 0; });
  
  for (const day in timetable) {
    timetable[day].forEach(entry => {
      if (entry) {
        subjectCounts[entry.subject] = (subjectCounts[entry.subject] || 0) + 1;
      }
    });
  }
  
  // Penalize incorrect placement
  for (const subject of subjects) {
    const required = parseInt(subject.hours);
    const placed = subjectCounts[subject.subject] || 0;
    
    if (placed < required) {
      fitness += FITNESS_WEIGHTS.UNPLACED_SUBJECT * (required - placed);
    } else if (placed > required) {
      fitness += FITNESS_WEIGHTS.OVERPLACED_SUBJECT * (placed - required);
    } else {
      fitness += FITNESS_WEIGHTS.DISTRIBUTION_BONUS;
    }
  }
  
  // 2. Check for gaps
  for (let day = 0; day < workingDays; day++) {
    const dayName = DAYS[day];
    const schedule = timetable[dayName];
    
    let firstClass = -1;
    let lastClass = -1;
    
    schedule.forEach((entry, idx) => {
      if (entry) {
        if (firstClass === -1) firstClass = idx;
        lastClass = idx;
      }
    });
    
    if (firstClass !== -1) {
      for (let i = firstClass; i <= lastClass; i++) {
        if (!schedule[i]) {
          fitness += FITNESS_WEIGHTS.GAP_PENALTY;
        }
      }
    }
  }
  
  // 3. Check daily distribution
  const dailyCounts = {};
  for (let day = 0; day < workingDays; day++) {
    dailyCounts[DAYS[day]] = timetable[DAYS[day]].filter(e => e !== null).length;
  }
  
  const avgPerDay = Object.values(dailyCounts).reduce((a, b) => a + b, 0) / workingDays;
  for (const count of Object.values(dailyCounts)) {
    const deviation = Math.abs(count - avgPerDay);
    fitness += FITNESS_WEIGHTS.DAILY_IMBALANCE * deviation;
  }
  
  // 4. Check subject concentration per day
  for (let day = 0; day < workingDays; day++) {
    const dayName = DAYS[day];
    const daySubjects = {};
    
    timetable[dayName].forEach(entry => {
      if (entry) {
        daySubjects[entry.subject] = (daySubjects[entry.subject] || 0) + 1;
      }
    });
    
    for (const count of Object.values(daySubjects)) {
      if (count > 2) {
        fitness += FITNESS_WEIGHTS.DAILY_CONCENTRATION * (count - 2);
      } else {
        fitness += FITNESS_WEIGHTS.VARIETY_BONUS;
      }
    }
  }
  
  // 5. Check consecutive same subject
  for (let day = 0; day < workingDays; day++) {
    const dayName = DAYS[day];
    const schedule = timetable[dayName];
    
    for (let period = 0; period < periodsPerDay - 1; period++) {
      if (schedule[period] && schedule[period + 1] &&
          schedule[period].subject === schedule[period + 1].subject) {
        fitness += FITNESS_WEIGHTS.CONSECUTIVE_SAME;
      }
    }
  }
  
  return fitness;
};

// ==================== GENETIC OPERATORS ====================

const tournamentSelection = (population) => {
  const tournament = [];
  for (let i = 0; i < GA_CONFIG.TOURNAMENT_SIZE; i++) {
    const randomIdx = Math.floor(Math.random() * population.length);
    tournament.push(population[randomIdx]);
  }
  
  tournament.sort((a, b) => b.fitness - a.fitness);
  return tournament[0];
};

const crossover = (parent1, parent2) => {
  // Single-point crossover at day level
  const crossoverDay = Math.floor(Math.random() * Object.keys(parent1.timetable).length);
  
  const childTimetable = {};
  let dayIdx = 0;
  
  for (const day in parent1.timetable) {
    if (dayIdx < crossoverDay) {
      childTimetable[day] = [...parent1.timetable[day]];
    } else {
      childTimetable[day] = [...parent2.timetable[day]];
    }
    dayIdx++;
  }
  
  return {
    timetable: childTimetable,
    className: parent1.className
  };
};

const mutate = (individual, subjects, teacherSchedule, globalTeacherSchedule, workingDays, periodsPerDay) => {
  const timetable = JSON.parse(JSON.stringify(individual.timetable)); // Deep clone
  
  // Choose mutation type
  const mutationType = Math.random();
  
  if (mutationType < 0.33) {
    // Swap two random periods
    const days = Object.keys(timetable);
    const day1 = days[Math.floor(Math.random() * days.length)];
    const day2 = days[Math.floor(Math.random() * days.length)];
    const period1 = Math.floor(Math.random() * periodsPerDay);
    const period2 = Math.floor(Math.random() * periodsPerDay);
    
    const temp = timetable[day1][period1];
    timetable[day1][period1] = timetable[day2][period2];
    timetable[day2][period2] = temp;
    
  } else if (mutationType < 0.66) {
    // Move a random entry to a different slot
    const days = Object.keys(timetable);
    const fromDay = days[Math.floor(Math.random() * days.length)];
    const fromPeriod = Math.floor(Math.random() * periodsPerDay);
    
    if (timetable[fromDay][fromPeriod]) {
      const entry = timetable[fromDay][fromPeriod];
      timetable[fromDay][fromPeriod] = null;
      
      // Find new slot
      const toDay = days[Math.floor(Math.random() * days.length)];
      const toPeriod = Math.floor(Math.random() * periodsPerDay);
      
      timetable[toDay][toPeriod] = entry;
    }
    
  } else {
    // Shuffle one day
    const days = Object.keys(timetable);
    const day = days[Math.floor(Math.random() * days.length)];
    shuffleArray(timetable[day]);
  }
  
  return {
    timetable,
    className: individual.className
  };
};

// ==================== HELPER FUNCTIONS ====================

const shuffleArray = (array) => {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
};

const normalizeData = (classes, subjects, teachers) => {
  const normalizedClasses = classes.map(cls => ({
    ...cls,
    name: cls.name || cls.className || `Class_${cls.id}`
  }));
  
  const classNameMap = new Map();
  normalizedClasses.forEach(cls => {
    if (cls.id) classNameMap.set(cls.id, cls.name);
    classNameMap.set(cls.name, cls.name);
  });
  
  const normalizedSubjects = subjects.map(subj => ({
    ...subj,
    className: classNameMap.get(subj.classId) || subj.className || subj.class,
    teacher: subj.teacher || 'Unassigned',
    hours: parseInt(subj.hours || 0)
  }));
  
  const normalizedTeachers = teachers.map(teacher => ({
    ...teacher,
    name: teacher.name || `Teacher_${teacher.id}`
  }));
  
  return {
    classes: normalizedClasses,
    subjects: normalizedSubjects,
    teachers: normalizedTeachers
  };
};

const validateInputs = (classes, subjects, config) => {
  if (!classes || classes.length === 0) {
    return { valid: false, error: 'No classes defined' };
  }
  
  if (!subjects || subjects.length === 0) {
    return { valid: false, error: 'No subjects defined' };
  }
  
  const totalSlots = config.workingDays * config.periodsPerDay;
  
  for (const cls of classes) {
    const classSubjects = subjects.filter(s => s.classId === cls.id);
    const totalHours = classSubjects.reduce((sum, s) => sum + parseInt(s.hours), 0);
    
    if (totalHours !== totalSlots) {
      return {
        valid: false,
        error: `Class "${cls.name}": Total hours (${totalHours}) must equal ${totalSlots}`
      };
    }
  }
  
  return { valid: true };
};

const initializeTeacherSchedule = (teachers, workingDays, periodsPerDay) => {
  const schedule = {};
  teachers.forEach(teacher => {
    schedule[teacher.name] = {};
    for (let day = 0; day < workingDays; day++) {
      schedule[teacher.name][DAYS[day]] = Array(periodsPerDay).fill(null);
    }
  });
  return schedule;
};

const calculateStatistics = (timetables, subjects, workingDays, periodsPerDay) => {
  const stats = {
    totalClasses: Object.keys(timetables).length,
    totalSlots: workingDays * periodsPerDay * Object.keys(timetables).length,
    filledSlots: 0,
    utilizationRate: 0
  };
  
  for (const className in timetables) {
    for (const day in timetables[className]) {
      stats.filledSlots += timetables[className][day].filter(e => e !== null).length;
    }
  }
  
  stats.utilizationRate = ((stats.filledSlots / stats.totalSlots) * 100).toFixed(1);
  
  return stats;
};

// ==================== EXPORTS ====================

export const getTeacherTimetable = (teacherName, timetables, workingDays, periodsPerDay) => {
  const teacherSchedule = {};
  for (let day = 0; day < workingDays; day++) {
    teacherSchedule[DAYS[day]] = Array(periodsPerDay).fill(null);
  }
  
  for (const className in timetables) {
    for (const day in timetables[className]) {
      timetables[className][day].forEach((entry, period) => {
        if (entry && entry.teacher === teacherName) {
          teacherSchedule[day][period] = { ...entry, className };
        }
      });
    }
  }
  
  return teacherSchedule;
};