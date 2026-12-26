export const stats = [
  { label: 'Total Members', value: 4820 },
  { label: 'Professional Trainers', value: 32 },
  { label: 'Training Programs', value: 18 },
  { label: 'Years of Experience', value: 12 },
]

export const plans = [
  { id: 'basic', name: 'BASIC', price: 1499, desc: 'Gym access, standard equipment, basic guidance, locker.', benefits: ['Gym access', 'Standard equipment access', 'Basic workout guidance', 'Locker access'] },
  { id: 'premium', name: 'PREMIUM', price: 2999, desc: 'Full gym, group classes, assessment, diet guidance.', benefits: ['Full gym access', 'Group fitness classes', 'Personal fitness assessment', 'Diet guidance', 'Locker access'], popular: true },
  { id: 'elite', name: 'ELITE', price: 5499, desc: 'All premium + personal trainer, custom plans, priority booking.', benefits: ['All Premium benefits', 'Personal trainer sessions', 'Customized workout plans', 'Priority class booking', 'Personalized fitness consultation'] },
]

export const trainers = [
  { id: 1, name: 'Vikram Rao', spec: 'Strength Training', exp: 8, rating: 4.9, bio: 'Certified strength coach specializing in powerlifting and muscle building.', img: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?w=400' },
  { id: 2, name: 'Priya Nair', spec: 'Yoga', exp: 6, rating: 4.8, bio: 'Yoga instructor focused on flexibility, mindfulness and recovery.', img: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?w=400' },
  { id: 3, name: 'Arjun Mehta', spec: 'Cardio Training', exp: 7, rating: 4.7, bio: 'Cardio and HIIT specialist for fat loss and endurance.', img: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400' },
  { id: 4, name: 'Neha Kapoor', spec: 'Functional Training', exp: 5, rating: 4.9, bio: 'Functional movement and athletic performance coach.', img: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?w=400' },
]

export const equipment = [
  { id: 1, name: 'Treadmill', cat: 'Cardio', desc: 'Motorized running machine for cardio.', img: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=400', purpose: 'Cardiovascular endurance', muscles: 'Legs, Core', level: 'Beginner' },
  { id: 2, name: 'Bench Press', cat: 'Strength', desc: 'Barbell bench for chest strength.', img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400', purpose: 'Chest strength', muscles: 'Chest, Triceps', level: 'Intermediate' },
  { id: 3, name: 'Dumbbells', cat: 'Free Weights', desc: 'Adjustable dumbbells for free weight training.', img: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400', purpose: 'Muscle building', muscles: 'Full body', level: 'Beginner' },
  { id: 4, name: 'Kettlebell', cat: 'Functional', desc: 'Kettlebells for functional movements.', img: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=400', purpose: 'Functional strength', muscles: 'Full body', level: 'Intermediate' },
  { id: 5, name: 'Leg Press', cat: 'Lower Body', desc: 'Machine for leg strength.', img: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400', purpose: 'Leg strength', muscles: 'Quads, Glutes', level: 'Beginner' },
  { id: 6, name: 'Lat Pulldown', cat: 'Upper Body', desc: 'Back machine for lat development.', img: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=400', purpose: 'Back strength', muscles: 'Lats, Biceps', level: 'Intermediate' },
]

export const classes = [
  { id: 1, name: 'Zumba', trainer: 'Priya Nair', date: 'Mon', time: '07:00', dur: 45, seats: 20, desc: 'High-energy dance fitness.' },
  { id: 2, name: 'Yoga', trainer: 'Priya Nair', date: 'Tue', time: '08:00', dur: 60, seats: 15, desc: 'Flexibility and mindfulness.' },
  { id: 3, name: 'HIIT', trainer: 'Arjun Mehta', date: 'Wed', time: '18:00', dur: 30, seats: 12, desc: 'Intense interval training.' },
  { id: 4, name: 'Cross Training', trainer: 'Vikram Rao', date: 'Thu', time: '17:00', dur: 50, seats: 10, desc: 'Mixed modality training.' },
  { id: 5, name: 'Strength Training', trainer: 'Vikram Rao', date: 'Fri', time: '19:00', dur: 60, seats: 8, desc: 'Heavy lifting focus.' },
]

export const testimonials = [
  { name: 'Rahul S.', text: 'Best gym in the city. Premium equipment and trainers.', rating: 5 },
  { name: 'Ananya P.', text: 'Love the classes and the dashboard experience.', rating: 5 },
  { name: 'Karthik R.', text: 'Transformed my fitness journey in 6 months.', rating: 4 },
]
