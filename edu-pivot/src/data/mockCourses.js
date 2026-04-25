export const getCoursesByInterests = (interests) => {
  const db = {
    web: [
      { id: 'web1', title: 'React Mastery', description: 'Advanced UI patterns and state management strategies.', interest: 'web', chapters: [
        { id: 'c1', title: 'Components', duration: '10:00' },
        { id: 'c2', title: 'State Management', duration: '15:00' }
      ]},
      { id: 'web2', title: 'Frontend Architecture', description: 'Scale your web apps with proper design patterns.', interest: 'web', chapters: [
        { id: 'c1', title: 'Project Structure', duration: '08:00' },
        { id: 'c2', title: 'Performance', duration: '12:00' }
      ]},
    ],
    ai: [
      { id: 'ai1', title: 'Machine Learning Basics', description: 'Introduction to AI models and data processing.', interest: 'ai', chapters: [
        { id: 'c1', title: 'Linear Regression', duration: '20:00' },
        { id: 'c2', title: 'Neural Networks', duration: '25:00' }
      ]},
      { id: 'ai2', title: 'Modern NLP Systems', description: 'Transformers and attention mechanisms explained.', interest: 'ai', chapters: [
        { id: 'c1', title: 'Embeddings', duration: '15:00' },
        { id: 'c2', title: 'Transformers', duration: '18:00' }
      ]}
    ],
    data: [
      { id: 'data1', title: 'Data Science 101', description: 'Analyzing huge datasets with Python.', interest: 'data', chapters: [
        { id: 'c1', title: 'Pandas & Numpy', duration: '22:00' },
        { id: 'c2', title: 'Data Visualization', duration: '14:00' }
      ]}
    ],
    cloud: [
      { id: 'cloud1', title: 'Cloud Infrastructure', description: 'AWS, GCP, and Azure fundamentals.', interest: 'cloud', chapters: [
        { id: 'c1', title: 'Compute & Storage', duration: '19:00' },
        { id: 'c2', title: 'Networking', duration: '15:00' }
      ]}
    ],
    cyber: [
      { id: 'cyber1', title: 'Ethical Hacking', description: 'Defend your systems proactively.', interest: 'cyber', chapters: [
        { id: 'c1', title: 'Reconnaissance', duration: '16:00' },
        { id: 'c2', title: 'Exploitation', duration: '20:00' }
      ]}
    ],
    uiux: [
      { id: 'uiux1', title: 'UI/UX Principles', description: 'Design engaging and accessible interfaces.', interest: 'uiux', chapters: [
        { id: 'c1', title: 'User Research', duration: '12:00' },
        { id: 'c2', title: 'Prototyping', duration: '22:00' }
      ]}
    ]
  };

  let results = [];
  interests.forEach(interest => {
    if (db[interest]) results.push(...db[interest]);
  });
  return results;
};
