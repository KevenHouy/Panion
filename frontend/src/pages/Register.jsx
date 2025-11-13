import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { FaArrowRight, FaArrowLeft, FaUser, FaHeart, FaImage, FaSmile, FaCheck, FaStar, FaStarHalfAlt, FaPlus, FaTimes, FaMoon, FaBrain } from 'react-icons/fa';
import { IoMdMusicalNote, IoMdFitness, IoMdRestaurant, IoMdCamera, IoMdBook, IoMdTv, IoMdPlanet, IoMdHome, IoMdPeople, IoMdTrendingUp, IoMdFlower, IoMdCodeWorking } from 'react-icons/io';
import useAuthStore from '../store/authStore';
import { toast } from 'react-toastify';
import './Register.css';

// Zodiac Signs
const ZODIAC_SIGNS = {
  'Aries': { symbol: '♈', dates: 'Mar 21 - Apr 19', color: '#FF6B6B', element: 'Fire' },
  'Taurus': { symbol: '♉', dates: 'Apr 20 - May 20', color: '#4ECDC4', element: 'Earth' },
  'Gemini': { symbol: '♊', dates: 'May 21 - Jun 20', color: '#FFD93D', element: 'Air' },
  'Cancer': { symbol: '♋', dates: 'Jun 21 - Jul 22', color: '#95E1D3', element: 'Water' },
  'Leo': { symbol: '♌', dates: 'Jul 23 - Aug 22', color: '#FFA07A', element: 'Fire' },
  'Virgo': { symbol: '♍', dates: 'Aug 23 - Sep 22', color: '#98D8C8', element: 'Earth' },
  'Libra': { symbol: '♎', dates: 'Sep 23 - Oct 22', color: '#F7DC6F', element: 'Air' },
  'Scorpio': { symbol: '♏', dates: 'Oct 23 - Nov 21', color: '#BB8FCE', element: 'Water' },
  'Sagittarius': { symbol: '♐', dates: 'Nov 22 - Dec 21', color: '#85C1E2', element: 'Fire' },
  'Capricorn': { symbol: '♑', dates: 'Dec 22 - Jan 19', color: '#F8B739', element: 'Earth' },
  'Aquarius': { symbol: '♒', dates: 'Jan 20 - Feb 18', color: '#5DADE2', element: 'Air' },
  'Pisces': { symbol: '♓', dates: 'Feb 19 - Mar 20', color: '#AED6F1', element: 'Water' }
};

// MBTI Types
const MBTI_TYPES = {
  'INTJ': { name: 'Architect', category: 'Analyst', color: '#667eea', description: 'Strategic, independent, and decisive' },
  'INTP': { name: 'Thinker', category: 'Analyst', color: '#764ba2', description: 'Innovative, logical, and curious' },
  'ENTJ': { name: 'Commander', category: 'Analyst', color: '#f093fb', description: 'Bold, imaginative, and strong-willed' },
  'ENTP': { name: 'Debater', category: 'Analyst', color: '#4facfe', description: 'Smart, curious, and quick-witted' },
  'INFJ': { name: 'Advocate', category: 'Diplomat', color: '#43e97b', description: 'Creative, insightful, and principled' },
  'INFP': { name: 'Mediator', category: 'Diplomat', color: '#38f9d7', description: 'Poetic, kind, and altruistic' },
  'ENFJ': { name: 'Protagonist', category: 'Diplomat', color: '#fa709a', description: 'Charismatic, inspiring, and natural-born leaders' },
  'ENFP': { name: 'Campaigner', category: 'Diplomat', color: '#fee140', description: 'Enthusiastic, creative, and sociable' },
  'ISTJ': { name: 'Logistician', category: 'Sentinel', color: '#30cfd0', description: 'Practical, fact-minded, and reliable' },
  'ISFJ': { name: 'Protector', category: 'Sentinel', color: '#330867', description: 'Warm-hearted, dedicated, and responsible' },
  'ESTJ': { name: 'Executive', category: 'Sentinel', color: '#a8edea', description: 'Excellent administrators, natural-born leaders' },
  'ESFJ': { name: 'Consul', category: 'Sentinel', color: '#fed6e3', description: 'Extraordinarily caring, social, and popular' },
  'ISTP': { name: 'Virtuoso', category: 'Explorer', color: '#ff9a9e', description: 'Bold, practical experimenters' },
  'ISFP': { name: 'Adventurer', category: 'Explorer', color: '#fecfef', description: 'Flexible, charming, and always ready to explore' },
  'ESTP': { name: 'Entrepreneur', category: 'Explorer', color: '#ffecd2', description: 'Smart, energetic, and perceptive' },
  'ESFP': { name: 'Entertainer', category: 'Explorer', color: '#fcb69f', description: 'Spontaneous, energetic, and enthusiastic' }
};

// Personality/Interest Types with associated interests
const PERSONALITY_TYPES = {
  'Adventure Seeker': {
    icon: IoMdPlanet,
    color: '#FF6B6B',
    description: 'Love exploring, traveling, and trying new experiences',
    interests: ['Travel', 'Hiking', 'Camping', 'Rock Climbing', 'Surfing', 'Skydiving', 'Scuba Diving', 'Road Trips', 'Adventure Sports', 'Exploring']
  },
  'Creative Soul': {
    icon: IoMdCamera,
    color: '#4ECDC4',
    description: 'Artistic, expressive, and love creative activities',
    interests: ['Art', 'Photography', 'Drawing', 'Painting', 'Writing', 'Poetry', 'Design', 'Crafts', 'Theater', 'Dancing', 'Music Production']
  },
  'Intellectual': {
    icon: IoMdBook,
    color: '#95E1D3',
    description: 'Curious minds who love learning and deep conversations',
    interests: ['Reading', 'Philosophy', 'Science', 'History', 'Psychology', 'Politics', 'Mathematics', 'Literature', 'Debate', 'Documentaries']
  },
  'Social Butterfly': {
    icon: IoMdPeople,
    color: '#F38181',
    description: 'Outgoing, social, and love meeting new people',
    interests: ['Parties', 'Networking', 'Social Events', 'Dancing', 'Comedy', 'Entertainment', 'Group Activities', 'Team Sports', 'Community Events']
  },
  'Homebody': {
    icon: IoMdHome,
    color: '#AA96DA',
    description: 'Enjoy cozy nights in, comfort, and quality time at home',
    interests: ['Movies', 'TV Shows', 'Board Games', 'Cooking', 'Reading', 'Gardening', 'Crafts', 'Video Games', 'Comfort Food', 'Relaxation']
  },
  'Fitness Enthusiast': {
    icon: IoMdFitness,
    color: '#FCBAD3',
    description: 'Active lifestyle, health-conscious, and love physical activities',
    interests: ['Gym', 'Running', 'Cycling', 'Yoga', 'CrossFit', 'Swimming', 'Martial Arts', 'Pilates', 'Fitness', 'Health & Wellness']
  },
  'Foodie': {
    icon: IoMdRestaurant,
    color: '#FFD93D',
    description: 'Passionate about food, cooking, and culinary experiences',
    interests: ['Cooking', 'Fine Dining', 'Food Tours', 'Wine', 'Coffee', 'Baking', 'Restaurants', 'Cuisine', 'Food Photography', 'Food Blogs']
  },
  'Arts & Culture': {
    icon: IoMdTv,
    color: '#6BCB77',
    description: 'Appreciate art, culture, museums, and cultural events',
    interests: ['Museums', 'Theater', 'Opera', 'Ballet', 'Art Galleries', 'Classical Music', 'Film Festivals', 'Cultural Events', 'History', 'Architecture']
  },
  'Tech Enthusiast': {
    icon: IoMdCodeWorking,
    color: '#4D96FF',
    description: 'Tech-savvy, love gadgets, coding, and innovation',
    interests: ['Technology', 'Gaming', 'Programming', 'AI', 'Robotics', 'Startups', 'Innovation', 'Gadgets', 'Crypto', 'Tech News']
  },
  'Nature Lover': {
    icon: IoMdFlower,
    color: '#95D5B2',
    description: 'Connected to nature, love outdoors and environmental causes',
    interests: ['Hiking', 'Camping', 'Gardening', 'Wildlife', 'Bird Watching', 'Nature Photography', 'Sustainability', 'Outdoor Activities', 'Beach', 'Mountains']
  },
  'Music Lover': {
    icon: IoMdMusicalNote,
    color: '#FF6B9D',
    description: 'Passionate about music, concerts, and discovering new artists',
    interests: ['Music', 'Concerts', 'Live Music', 'Music Festivals', 'Vinyl', 'Music Production', 'Singing', 'Instruments', 'Music Discovery', 'Genres']
  },
  'Wellness & Mindfulness': {
    icon: IoMdTrendingUp,
    color: '#C7CEEA',
    description: 'Focus on mental health, mindfulness, and personal growth',
    interests: ['Meditation', 'Yoga', 'Mindfulness', 'Therapy', 'Self-Care', 'Mental Health', 'Spirituality', 'Personal Development', 'Retreats', 'Wellness']
  }
};

const Register = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    role: 'client',
    firstName: '',
    lastName: '',
    age: '',
    bio: '',
    primaryType: '',
    subTypes: [],
    interests: [],
    mbtiType: '',
    horoscope: '',
    profilePicture: null
  });
  const [loading, setLoading] = useState(false);
  const [customInterestInput, setCustomInterestInput] = useState('');
  const { register, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePrimaryTypeSelect = (type) => {
    setFormData(prev => {
      // If selecting the same type, deselect it
      if (prev.primaryType === type) {
        return { ...prev, primaryType: '' };
      }
      // If it was a subtype, remove it from subtypes
      const subTypes = prev.subTypes.filter(t => t !== type);
      return { ...prev, primaryType: type, subTypes };
    });
  };

  const handleSubTypeToggle = (type) => {
    setFormData(prev => {
      // Can't select primary type as subtype
      if (prev.primaryType === type) {
        return prev;
      }
      const subTypes = prev.subTypes.includes(type)
        ? prev.subTypes.filter(t => t !== type)
        : [...prev.subTypes, type];
      return { ...prev, subTypes };
    });
  };

  const handleInterestToggle = (interest) => {
    setFormData(prev => {
      const interests = prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest];
      return { ...prev, interests };
    });
  };

  const handleAddCustomInterest = () => {
    const interest = customInterestInput.trim();
    
    if (!interest) {
      toast.error('Please enter an interest');
      return;
    }

    // Check if interest already exists (case-insensitive)
    const interestLower = interest.toLowerCase();
    const exists = formData.interests.some(i => i.toLowerCase() === interestLower);
    
    if (exists) {
      toast.error('This interest is already added');
      return;
    }

    // Check if it's a predefined interest (case-insensitive)
    const availableInterests = getAvailableInterests();
    const isPredefined = availableInterests.some(i => i.toLowerCase() === interestLower);
    
    if (isPredefined) {
      toast.info('This interest is already available in the list above');
      return;
    }

    // Add custom interest
    setFormData(prev => ({
      ...prev,
      interests: [...prev.interests, interest]
    }));
    
    setCustomInterestInput('');
    toast.success('Custom interest added!');
  };

  const handleRemoveInterest = (interest) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.filter(i => i !== interest)
    }));
  };

  const handleCustomInterestKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddCustomInterest();
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, profilePicture: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Get available interests based on selected types
  const getAvailableInterests = () => {
    const selectedTypes = [formData.primaryType, ...formData.subTypes].filter(Boolean);
    const interestsSet = new Set();
    
    selectedTypes.forEach(type => {
      if (PERSONALITY_TYPES[type]) {
        PERSONALITY_TYPES[type].interests.forEach(interest => {
          interestsSet.add(interest);
        });
      }
    });
    
    return Array.from(interestsSet).sort();
  };

  // Separate predefined and custom interests
  const getInterestsDisplay = () => {
    const availableInterests = getAvailableInterests();
    const predefined = formData.interests.filter(i => 
      availableInterests.some(ai => ai.toLowerCase() === i.toLowerCase())
    );
    const custom = formData.interests.filter(i => 
      !availableInterests.some(ai => ai.toLowerCase() === i.toLowerCase())
    );
    
    return { predefined, custom };
  };

  const nextStep = () => {
    // Basic validation for each step
    if (step === 1 && !formData.role) {
      toast.error('Please select a role');
      return;
    }
    if (step === 2 && (!formData.firstName || !formData.lastName)) {
      toast.error('Please fill in your name');
      return;
    }
    if (step === 3 && (!formData.email || !formData.password || !formData.confirmPassword)) {
      toast.error('Please fill in all account fields');
      return;
    }
    if (step === 4.5 && !formData.primaryType) {
      toast.error('Please select your main personality type');
      return;
    }
    // Handle step increments
    if (step === 4) {
      setStep(4.5);
    } else if (step === 4.5) {
      setStep(5); // Subtypes step
    } else if (step === 5) {
      setStep(5.5); // Horoscope step
    } else if (step === 5.5) {
      setStep(5.75); // MBTI step
    } else if (step === 5.75) {
      setStep(6); // Interests step
    } else if (step < 4) {
      setStep(step + 1);
    }
  };

  const prevStep = () => {
    // Handle step decrements
    if (step === 6) {
      setStep(5.75);
    } else if (step === 5.75) {
      setStep(5.5);
    } else if (step === 5.5) {
      setStep(5);
    } else if (step === 5) {
      setStep(4.5);
    } else if (step === 4.5) {
      setStep(4);
    } else if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password.length < 8) {
      toast.error('Password must be at least 8 characters long');
      return;
    }

    if (!formData.primaryType) {
      toast.error('Please select your main personality type');
      return;
    }

    setLoading(true);

    const { confirmPassword, profilePicture, ...userData } = formData;
    
    // Clean up userData - remove empty strings and convert to proper types
    const cleanedUserData = {
      ...userData,
      age: userData.age && userData.age !== '' ? parseInt(userData.age) : undefined,
      bio: userData.bio && userData.bio.trim() !== '' ? userData.bio.trim() : undefined,
      primaryType: userData.primaryType && userData.primaryType.trim() !== '' ? userData.primaryType.trim() : undefined,
      subTypes: Array.isArray(userData.subTypes) && userData.subTypes.length > 0 ? userData.subTypes : undefined,
      interests: Array.isArray(userData.interests) && userData.interests.length > 0 ? userData.interests : undefined,
      mbtiType: userData.mbtiType && userData.mbtiType.trim() !== '' ? userData.mbtiType.trim() : undefined,
      horoscope: userData.horoscope && userData.horoscope.trim() !== '' ? userData.horoscope.trim() : undefined,
    };
    
    // Remove undefined fields
    Object.keys(cleanedUserData).forEach(key => {
      if (cleanedUserData[key] === undefined) {
        delete cleanedUserData[key];
      }
    });
    
    // Debug: Log what we're sending
    console.log('Registering with data:', { ...cleanedUserData, password: '***' });
    
    const result = await register(cleanedUserData);

    if (result.success) {
      toast.success('Welcome to Panion! 🎉');
      navigate('/dashboard');
    } else {
      console.error('Registration failed:', result);
      toast.error(result.message || 'Registration failed. Please check the console for details.');
    }

    setLoading(false);
  };

  // Calculate progress (steps: 1, 2, 3, 4, 4.5, 5, 5.5, 5.75, 6 = 9 steps total)
  const totalSteps = 9;
  const stepNumberMap = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 4.5, 6: 5, 7: 5.5, 8: 5.75, 9: 6 };
  let currentStepNumber = step;
  for (const [num, value] of Object.entries(stepNumberMap)) {
    if (Math.abs(value - step) < 0.1) {
      currentStepNumber = parseInt(num);
      break;
    }
  }
  const progress = (currentStepNumber / totalSteps) * 100;
  const availableInterests = getAvailableInterests();

  return (
    <div className="register-container">
      <div className="register-card">
        {/* Progress Bar */}
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }}></div>
        </div>
        <div className="progress-steps">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((s) => {
            // Map step numbers to actual step values: 1,2,3,4,4.5,5,5.5,5.75,6
            const stepMap = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 4.5, 6: 5, 7: 5.5, 8: 5.75, 9: 6 };
            const stepValue = stepMap[s];
            const isActive = step >= stepValue;
            const isCurrent = Math.abs(step - stepValue) < 0.1;
            const isCompleted = step > stepValue;
            const stepTitles = { 5: 'Primary', 6: 'Subtypes', 7: 'Horoscope', 8: 'MBTI', 9: 'Interests' };
            return (
              <div 
                key={s} 
                className={`progress-step ${isActive ? 'active' : ''} ${isCurrent ? 'current' : ''}`}
                title={stepTitles[s] || `Step ${s}`}
              >
                {isCompleted ? <FaCheck /> : s}
              </div>
            );
          })}
        </div>

        {/* Step 1: Welcome & Role */}
        {step === 1 && (
          <div className="register-step">
            <div className="step-icon">
              <FaHeart />
            </div>
            <h1>Welcome to Panion!</h1>
            <p className="step-description">Let's get you started. First, tell us who you are.</p>
            
            <div className="role-selection">
              <button
                type="button"
                className={`role-card ${formData.role === 'client' ? 'selected' : ''}`}
                onClick={() => setFormData({ ...formData, role: 'client' })}
              >
                <FaUser className="role-icon" />
                <h3>I'm looking for a companion</h3>
                <p>Book friendly meetups and conversations</p>
              </button>
              <button
                type="button"
                className={`role-card ${formData.role === 'provider' ? 'selected' : ''}`}
                onClick={() => setFormData({ ...formData, role: 'provider' })}
              >
                <FaHeart className="role-icon" />
                <h3>I want to be a companion</h3>
                <p>Offer your time and friendship</p>
              </button>
            </div>

            <button onClick={nextStep} className="btn btn-primary btn-large">
              Continue <FaArrowRight />
            </button>
          </div>
        )}

        {/* Step 2: Basic Info */}
        {step === 2 && (
          <div className="register-step">
            <div className="step-icon">
              <FaUser />
            </div>
            <h1>Tell us about yourself</h1>
            <p className="step-description">We need some basic information to get started.</p>
            
            <div className="form-fields">
              <div className="input-group">
                <label>First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  required
                  className="input input-large"
                  placeholder="What's your first name?"
                />
              </div>
              
              <div className="input-group">
                <label>Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  required
                  className="input input-large"
                  placeholder="What's your last name?"
                />
              </div>
              
              <div className="input-group">
                <label>Age</label>
                <input
                  type="number"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  min="18"
                  max="100"
                  className="input input-large"
                  placeholder="How old are you?"
                />
              </div>
            </div>

            <div className="step-actions">
              <button type="button" onClick={prevStep} className="btn btn-secondary">
                <FaArrowLeft /> Back
              </button>
              <button type="button" onClick={nextStep} className="btn btn-primary btn-large">
                Continue <FaArrowRight />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Account Details */}
        {step === 3 && (
          <div className="register-step">
            <div className="step-icon">
              <FaUser />
            </div>
            <h1>Create your account</h1>
            <p className="step-description">Set up your email and password.</p>
            
            <div className="form-fields">
              <div className="input-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="input input-large"
                  placeholder="your.email@example.com"
                />
              </div>
              
              <div className="input-group">
                <label>Password</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="input input-large"
                  placeholder="Create a password (min. 8 characters)"
                />
                <small>At least 8 characters</small>
              </div>
              
              <div className="input-group">
                <label>Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="input input-large"
                  placeholder="Confirm your password"
                />
              </div>
            </div>

            <div className="step-actions">
              <button type="button" onClick={prevStep} className="btn btn-secondary">
                <FaArrowLeft /> Back
              </button>
              <button type="button" onClick={nextStep} className="btn btn-primary btn-large">
                Continue <FaArrowRight />
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Profile Picture */}
        {step === 4 && (
          <div className="register-step">
            <div className="step-icon">
              <FaImage />
            </div>
            <h1>Add a profile picture</h1>
            <p className="step-description">Show your best self! You can skip this for now.</p>
            
            <div className="profile-picture-upload">
              <div className="picture-preview">
                {formData.profilePicture ? (
                  <img src={formData.profilePicture} alt="Profile" />
                ) : (
                  <div className="picture-placeholder">
                    <FaUser className="placeholder-icon" />
                    <p>No photo yet</p>
                  </div>
                )}
              </div>
              
              <label className="upload-button">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  style={{ display: 'none' }}
                />
                <span className="btn btn-primary">
                  {formData.profilePicture ? 'Change Photo' : 'Upload Photo'}
                </span>
              </label>
            </div>

            <div className="step-actions">
              <button type="button" onClick={prevStep} className="btn btn-secondary">
                <FaArrowLeft /> Back
              </button>
              <button type="button" onClick={nextStep} className="btn btn-primary btn-large">
                Continue <FaArrowRight />
              </button>
            </div>
          </div>
        )}

        {/* Step 4.5: Primary Personality Type */}
        {step === 4.5 && (
          <div className="register-step">
            <div className="step-icon">
              <FaStar />
            </div>
            <h1>What's your main vibe?</h1>
            <p className="step-description">Select the personality type that best describes you. This is your primary type.</p>
            
            <div className="personality-types-grid">
              {Object.entries(PERSONALITY_TYPES).map(([type, data]) => {
                const Icon = data.icon;
                const isSelected = formData.primaryType === type;
                
                return (
                  <button
                    key={type}
                    type="button"
                    className={`personality-type-card ${isSelected ? 'selected primary' : ''}`}
                    onClick={() => handlePrimaryTypeSelect(type)}
                    style={isSelected ? { borderColor: data.color, backgroundColor: `${data.color}15` } : {}}
                  >
                    <div className="type-icon" style={{ color: data.color }}>
                      <Icon />
                    </div>
                    <h3>{type}</h3>
                    <p>{data.description}</p>
                    {isSelected && (
                      <div className="type-badge primary-badge">
                        <FaStar /> Primary
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="step-actions">
              <button type="button" onClick={prevStep} className="btn btn-secondary">
                <FaArrowLeft /> Back
              </button>
              <button type="button" onClick={nextStep} className="btn btn-primary btn-large">
                Continue <FaArrowRight />
              </button>
            </div>
          </div>
        )}

        {/* Step 5: Sub Types */}
        {step === 5 && (
          <div className="register-step">
            <div className="step-icon">
              <FaStarHalfAlt />
            </div>
            <h1>Add more personality types</h1>
            <p className="step-description">Select additional types that also describe you (optional). These are your subtypes.</p>
            
            <div className="personality-types-grid">
              {Object.entries(PERSONALITY_TYPES).map(([type, data]) => {
                const Icon = data.icon;
                const isPrimary = formData.primaryType === type;
                const isSubType = formData.subTypes.includes(type);
                
                if (isPrimary) return null; // Don't show primary type here
                
                return (
                  <button
                    key={type}
                    type="button"
                    className={`personality-type-card ${isSubType ? 'selected subtype' : ''}`}
                    onClick={() => handleSubTypeToggle(type)}
                    style={isSubType ? { borderColor: data.color, backgroundColor: `${data.color}15` } : {}}
                  >
                    <div className="type-icon" style={{ color: data.color }}>
                      <Icon />
                    </div>
                    <h3>{type}</h3>
                    <p>{data.description}</p>
                    {isSubType && (
                      <div className="type-badge subtype-badge">
                        <FaCheck /> Subtype
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {formData.subTypes.length > 0 && (
              <div className="selected-types-preview">
                <strong>Selected subtypes:</strong> {formData.subTypes.join(', ')}
              </div>
            )}

            <div className="step-actions">
              <button type="button" onClick={prevStep} className="btn btn-secondary">
                <FaArrowLeft /> Back
              </button>
              <button type="button" onClick={nextStep} className="btn btn-primary btn-large">
                Continue <FaArrowRight />
              </button>
            </div>
          </div>
        )}

        {/* Step 5.5: Horoscope */}
        {step === 5.5 && (
          <div className="register-step">
            <div className="step-icon">
              <FaMoon />
            </div>
            <h1>What's your zodiac sign?</h1>
            <p className="step-description">Select your zodiac sign. This step is optional!</p>
            
            <div className="form-fields">
              <div className="zodiac-grid">
                {Object.entries(ZODIAC_SIGNS).map(([sign, data]) => {
                  const isSelected = formData.horoscope === sign;
                  return (
                    <button
                      key={sign}
                      type="button"
                      className={`zodiac-card ${isSelected ? 'selected' : ''}`}
                      onClick={() => setFormData({ ...formData, horoscope: isSelected ? '' : sign })}
                      style={isSelected ? { borderColor: data.color, backgroundColor: `${data.color}15` } : {}}
                    >
                      <div className="zodiac-symbol" style={{ color: data.color }}>
                        {data.symbol}
                      </div>
                      <h4>{sign}</h4>
                      <p className="zodiac-dates">{data.dates}</p>
                      <span className="zodiac-element">{data.element}</span>
                      {isSelected && (
                        <div className="selection-check">
                          <FaCheck />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="step-actions">
              <button type="button" onClick={prevStep} className="btn btn-secondary">
                <FaArrowLeft /> Back
              </button>
              <button type="button" onClick={nextStep} className="btn btn-primary btn-large">
                Continue <FaArrowRight />
              </button>
            </div>
          </div>
        )}

        {/* Step 5.75: MBTI */}
        {step === 5.75 && (
          <div className="register-step">
            <div className="step-icon">
              <FaBrain />
            </div>
            <h1>What's your MBTI type?</h1>
            <p className="step-description">Select your personality type. This step is optional!</p>
            
            <div className="form-fields">
              <div className="mbti-categories">
                {['Analyst', 'Diplomat', 'Sentinel', 'Explorer'].map((category) => {
                  const categoryTypes = Object.entries(MBTI_TYPES).filter(([_, data]) => data.category === category);
                  return (
                    <div key={category} className="mbti-category">
                      <h4 className="mbti-category-title">{category}s</h4>
                      <div className="mbti-grid">
                        {categoryTypes.map(([type, data]) => {
                          const isSelected = formData.mbtiType === type;
                          return (
                            <button
                              key={type}
                              type="button"
                              className={`mbti-card ${isSelected ? 'selected' : ''}`}
                              onClick={() => setFormData({ ...formData, mbtiType: isSelected ? '' : type })}
                              style={isSelected ? { borderColor: data.color, backgroundColor: `${data.color}15` } : {}}
                            >
                              <div className="mbti-type-code" style={{ color: data.color }}>
                                {type}
                              </div>
                              <h4>{data.name}</h4>
                              <p>{data.description}</p>
                              {isSelected && (
                                <div className="selection-check">
                                  <FaCheck />
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
              <small className="mbti-help-text">
                Don't know your MBTI? <a href="https://www.16personalities.com" target="_blank" rel="noopener noreferrer" className="external-link">Take a free test here</a>
              </small>
            </div>

            <div className="step-actions">
              <button type="button" onClick={prevStep} className="btn btn-secondary">
                <FaArrowLeft /> Back
              </button>
              <button type="button" onClick={nextStep} className="btn btn-primary btn-large">
                Continue <FaArrowRight />
              </button>
            </div>
          </div>
        )}

        {/* Step 6: Refine with Interests */}
        {step === 6 && (
          <div className="register-step">
            <div className="step-icon">
              <FaSmile />
            </div>
            <h1>Refine your interests</h1>
            <p className="step-description">Select specific interests that match your personality types. This helps us find better matches!</p>
            
            <div className="form-fields">
              <div className="input-group">
                <label>Bio (optional)</label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  className="input input-large"
                  rows="4"
                  placeholder="Tell us a bit about yourself..."
                  maxLength={500}
                />
                <small>{formData.bio.length}/500 characters</small>
              </div>
              
              {formData.primaryType && (
                <div className="selected-types-preview">
                  <strong>Your types:</strong> 
                  <span className="type-tag primary-type-tag">{formData.primaryType} (Primary)</span>
                  {formData.subTypes.map(type => (
                    <span key={type} className="type-tag subtype-type-tag">{type}</span>
                  ))}
                </div>
              )}
              
              <div className="interests-section">
                <label>Select your interests</label>
                
                {/* Predefined Interests */}
                {availableInterests.length > 0 && (
                  <div className="interests-subsection">
                    <h4 className="interests-subtitle">Suggested Interests</h4>
                    <div className="interests-grid">
                      {availableInterests.map((interest) => {
                        const isSelected = formData.interests.some(i => i.toLowerCase() === interest.toLowerCase());
                        return (
                          <button
                            key={interest}
                            type="button"
                            className={`interest-tag ${isSelected ? 'selected' : ''}`}
                            onClick={() => handleInterestToggle(interest)}
                          >
                            {interest}
                            {isSelected && <FaCheck className="check-icon" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Custom Interests Input */}
                <div className="custom-interests-section">
                  <h4 className="interests-subtitle">Add Your Own Interests</h4>
                  <div className="custom-interest-input-group">
                    <input
                      type="text"
                      value={customInterestInput}
                      onChange={(e) => setCustomInterestInput(e.target.value)}
                      onKeyPress={handleCustomInterestKeyPress}
                      className="input input-large custom-interest-input"
                      placeholder="Type an interest and press Enter or click Add"
                      maxLength={50}
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomInterest}
                      className="btn btn-primary add-interest-btn"
                      disabled={!customInterestInput.trim()}
                    >
                      <FaPlus /> Add
                    </button>
                  </div>
                  <small>Create custom interests that aren't in the list above</small>
                </div>

                {/* Selected Interests Display */}
                {formData.interests.length > 0 && (
                  <div className="selected-interests-section">
                    <h4 className="interests-subtitle">Your Selected Interests ({formData.interests.length})</h4>
                    <div className="selected-interests-grid">
                      {getInterestsDisplay().predefined.map((interest) => (
                        <div key={interest} className="selected-interest-tag">
                          <span>{interest}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveInterest(interest)}
                            className="remove-interest-btn"
                            title="Remove interest"
                          >
                            <FaTimes />
                          </button>
                        </div>
                      ))}
                      {getInterestsDisplay().custom.map((interest) => (
                        <div key={interest} className="selected-interest-tag custom">
                          <span>{interest}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveInterest(interest)}
                            className="remove-interest-btn"
                            title="Remove interest"
                          >
                            <FaTimes />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {availableInterests.length === 0 && formData.interests.length === 0 && (
                  <p className="no-interests-message">
                    Select your personality types to see suggested interests, or add your own custom interests above.
                  </p>
                )}
              </div>
            </div>

            <div className="step-actions">
              <button type="button" onClick={prevStep} className="btn btn-secondary">
                <FaArrowLeft /> Back
              </button>
              <button 
                type="button" 
                onClick={handleSubmit} 
                className="btn btn-primary btn-large"
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Complete Registration'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Register;
