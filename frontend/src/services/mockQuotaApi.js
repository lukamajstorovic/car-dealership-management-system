// Mock API service for quota system testing
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';

dayjs.extend(isBetween);

// Mock data - Dealership-based quotas
const mockQuotas = [
  {
    id: 1,
    dealership: { id: 1, name: 'AutoCroatia Zagreb', address: 'Ilica 142, Zagreb', manager: 'Ana Petrović' },
    createdBy: { id: 1, firstName: 'Ana', lastName: 'Petrović' },
    period: 'MONTHLY',
    targetYear: 2025,
    targetMonth: 9,
    targetQuarter: null,
    profitTarget: 2000,
    periodStart: '2025-09-01',
    periodEnd: '2025-09-30',
    isActive: true,
    description: 'Mjesečni cilj AutoCroatia Zagreb - rujan 2025',
    employeeCount: 3,
    createdAt: '2025-08-20T10:00:00',
    updatedAt: '2025-08-20T10:00:00'
  },
  {
    id: 2,
    dealership: { id: 2, name: 'Adria Motors Split', address: 'Poljička cesta 35, Split', manager: 'Mario Blažević' },
    createdBy: { id: 2, firstName: 'Mario', lastName: 'Blažević' },
    period: 'MONTHLY',
    targetYear: 2025,
    targetMonth: 9,
    targetQuarter: null,
    profitTarget: 1800,
    periodStart: '2025-09-01',
    periodEnd: '2025-09-30',
    isActive: true,
    description: 'Mjesečni cilj Adria Motors Split - rujan 2025',
    employeeCount: 3,
    createdAt: '2025-08-20T10:00:00',
    updatedAt: '2025-08-20T10:00:00'
  },
  {
    id: 3,
    dealership: { id: 3, name: 'Premium Auto Rijeka', address: 'Krešimirova 52a, Rijeka', manager: 'Petra Kovač' },
    createdBy: { id: 3, firstName: 'Petra', lastName: 'Kovač' },
    period: 'MONTHLY',
    targetYear: 2025,
    targetMonth: 9,
    targetQuarter: null,
    profitTarget: 1500,
    periodStart: '2025-09-01',
    periodEnd: '2025-09-30',
    isActive: true,
    description: 'Mjesečni cilj Premium Auto Rijeka - rujan 2025',
    employeeCount: 2,
    createdAt: '2025-08-20T10:00:00',
    updatedAt: '2025-08-20T10:00:00'
  },
  {
    id: 4,
    dealership: { id: 4, name: 'Slavonia Cars Osijek', address: 'Europska avenija 24, Osijek', manager: 'Josip Novak' },
    createdBy: { id: 4, firstName: 'Josip', lastName: 'Novak' },
    period: 'MONTHLY',
    targetYear: 2025,
    targetMonth: 9,
    targetQuarter: null,
    profitTarget: 1200,
    periodStart: '2025-09-01',
    periodEnd: '2025-09-30',
    isActive: true,
    description: 'Mjesečni cilj Slavonia Cars Osijek - rujan 2025',
    employeeCount: 2,
    createdAt: '2025-08-20T10:00:00',
    updatedAt: '2025-08-20T10:00:00'
  }
];

// Employee data per dealership
const dealershipEmployees = {
  1: [ // AutoCroatia Zagreb
    { id: 1, name: 'Marko Marić', position: 'Senior prodavač' },
    { id: 2, name: 'Petra Kovač', position: 'Prodavač' },
    { id: 3, name: 'Lucija Horvat', position: 'Junior prodavač' }
  ],
  2: [ // Adria Motors Split
    { id: 4, name: 'Ivan Petrović', position: 'Senior prodavač' },
    { id: 5, name: 'Marija Nikolić', position: 'Prodavač' },
    { id: 6, name: 'Stjepan Jurić', position: 'Prodavač' }
  ],
  3: [ // Premium Auto Rijeka
    { id: 7, name: 'Ana Matić', position: 'Prodavač' },
    { id: 8, name: 'Tomislav Babić', position: 'Junior prodavač' }
  ],
  4: [ // Slavonia Cars Osijek
    { id: 9, name: 'Josip Novak', position: 'Senior prodavač' },
    { id: 10, name: 'Ivana Šimić', position: 'Prodavač' }
  ]
};

const mockPerformances = [
  {
    id: 1,
    quotaId: 1,
    quota: mockQuotas[0],
    lastCalculated: '2025-09-15T12:00:00',
    employees: [
      { ...dealershipEmployees[1][0], profitTarget: 2000, profitAchieved: 1400, achievementPercentage: 70.0, status: 'BEHIND' },
      { ...dealershipEmployees[1][1], profitTarget: 2000, profitAchieved: 1600, achievementPercentage: 80.0, status: 'ON_TRACK' },
      { ...dealershipEmployees[1][2], profitTarget: 2000, profitAchieved: 900, achievementPercentage: 45.0, status: 'SIGNIFICANTLY_BEHIND' }
    ]
  },
  {
    id: 2,
    quotaId: 2,
    quota: mockQuotas[1],
    lastCalculated: '2025-09-15T12:00:00',
    employees: [
      { ...dealershipEmployees[2][0], profitTarget: 1800, profitAchieved: 1620, achievementPercentage: 90.0, status: 'ON_TRACK' },
      { ...dealershipEmployees[2][1], profitTarget: 1800, profitAchieved: 1440, achievementPercentage: 80.0, status: 'ON_TRACK' },
      { ...dealershipEmployees[2][2], profitTarget: 1800, profitAchieved: 1260, achievementPercentage: 70.0, status: 'BEHIND' }
    ]
  },
  {
    id: 3,
    quotaId: 3,
    quota: mockQuotas[2],
    lastCalculated: '2025-09-15T12:00:00',
    employees: [
      { ...dealershipEmployees[3][0], profitTarget: 1500, profitAchieved: 1800, achievementPercentage: 120.0, status: 'EXCEEDED' },
      { ...dealershipEmployees[3][1], profitTarget: 1500, profitAchieved: 1350, achievementPercentage: 90.0, status: 'ON_TRACK' }
    ]
  },
  {
    id: 4,
    quotaId: 4,
    quota: mockQuotas[3],
    lastCalculated: '2025-09-15T12:00:00',
    employees: [
      { ...dealershipEmployees[4][0], profitTarget: 1200, profitAchieved: 1320, achievementPercentage: 110.0, status: 'EXCEEDED' },
      { ...dealershipEmployees[4][1], profitTarget: 1200, profitAchieved: 1080, achievementPercentage: 90.0, status: 'ON_TRACK' }
    ]
  }
];

// Simulate API delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Mock API functions
export const mockQuotaApi = {
  // Quota CRUD operations
  async getAllQuotas() {
    await delay(300);
    return [...mockQuotas];
  },

  async getQuotaById(id) {
    await delay(200);
    const quota = mockQuotas.find(q => q.id === parseInt(id));
    if (!quota) {
      throw new Error('Kvota nije pronađena');
    }
    return quota;
  },

  async getQuotasByDealership(dealershipId) {
    await delay(250);
    return mockQuotas.filter(q => q.dealership.id === parseInt(dealershipId));
  },

  async getCurrentQuotas() {
    await delay(300);
    const now = dayjs();
    return mockQuotas.filter(q => 
      q.isActive && 
      now.isBetween(q.periodStart, q.periodEnd, 'day', '[]')
    );
  },

  async createQuota(quotaData) {
    await delay(500);
    const newQuota = {
      id: Math.max(...mockQuotas.map(q => q.id)) + 1,
      ...quotaData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    mockQuotas.push(newQuota);
    
    // Create initial performance record
    const newPerformance = {
      id: Math.max(...mockPerformances.map(p => p.id)) + 1,
      quotaId: newQuota.id,
      quota: newQuota,
      carsSold: 0,
      totalProfit: 0,
      totalRevenue: 0,
      carsAchievementPercentage: 0.00,
      profitAchievementPercentage: 0.00,
      revenueAchievementPercentage: 0.00,
      overallAchievementPercentage: 0.00,
      achievementStatus: 'NOT_STARTED',
      lastCalculated: new Date().toISOString()
    };
    
    mockPerformances.push(newPerformance);
    
    return newQuota;
  },

  async updateQuota(id, quotaData) {
    await delay(400);
    const index = mockQuotas.findIndex(q => q.id === parseInt(id));
    if (index === -1) {
      throw new Error('Kvota nije pronađena');
    }
    
    mockQuotas[index] = {
      ...mockQuotas[index],
      ...quotaData,
      updatedAt: new Date().toISOString()
    };
    
    return mockQuotas[index];
  },

  async deleteQuota(id) {
    await delay(300);
    const index = mockQuotas.findIndex(q => q.id === parseInt(id));
    if (index === -1) {
      throw new Error('Kvota nije pronađena');
    }
    
    mockQuotas[index].isActive = false;
    mockQuotas[index].updatedAt = new Date().toISOString();
    
    return { message: 'Kvota je uspješno obrisana' };
  },

  // Performance operations
  async getAllPerformances() {
    await delay(300);
    return [...mockPerformances];
  },

  async getPerformanceByQuotaId(quotaId) {
    await delay(200);
    const performance = mockPerformances.find(p => p.quotaId === parseInt(quotaId));
    if (!performance) {
      throw new Error('Performanse nisu pronađene');
    }
    return performance;
  },

  async getPerformancesByDealership(dealershipId) {
    await delay(250);
    return mockPerformances.filter(p => p.quota.dealership.id === parseInt(dealershipId));
  },

  async getCurrentPerformances() {
    await delay(300);
    const now = dayjs();
    return mockPerformances.filter(p => 
      p.quota.isActive && 
      now.isBetween(p.quota.periodStart, p.quota.periodEnd, 'day', '[]')
    );
  },

  async getTopPerformers(limit = 5) {
    await delay(250);
    const currentPerfs = await this.getCurrentPerformances();
    return currentPerfs
      .sort((a, b) => (b.overallAchievementPercentage || 0) - (a.overallAchievementPercentage || 0))
      .slice(0, limit);
  },

  async getUnderperformers() {
    await delay(250);
    const currentPerfs = await this.getCurrentPerformances();
    return currentPerfs.filter(p => 
      p.achievementStatus === 'BEHIND' || 
      p.achievementStatus === 'SIGNIFICANTLY_BEHIND'
    );
  },

  async recalculatePerformances() {
    await delay(800);
    // Simulate recalculation - in real implementation, this would recalculate from sales data
    mockPerformances.forEach(perf => {
      perf.lastCalculated = new Date().toISOString();
    });
    return { message: 'Performanse su uspješno preračunate' };
  },

  // Analytics and reports
  async getQuotaAnalytics(period = 'current') {
    await delay(400);
    
    const relevantPerfs = period === 'current' ? 
      await this.getCurrentPerformances() : 
      mockPerformances;

    const total = relevantPerfs.length;
    const exceeded = relevantPerfs.filter(p => p.achievementStatus === 'EXCEEDED').length;
    const onTrack = relevantPerfs.filter(p => p.achievementStatus === 'ON_TRACK').length;
    const behind = relevantPerfs.filter(p => 
      p.achievementStatus === 'BEHIND' || p.achievementStatus === 'SIGNIFICANTLY_BEHIND'
    ).length;
    const notStarted = relevantPerfs.filter(p => p.achievementStatus === 'NOT_STARTED').length;

    const avgAchievement = total > 0 ? 
      relevantPerfs.reduce((sum, p) => sum + (p.overallAchievementPercentage || 0), 0) / total : 0;

    const totalCarsTarget = relevantPerfs.reduce((sum, p) => sum + (p.quota.carsTarget || 0), 0);
    const totalCarsSold = relevantPerfs.reduce((sum, p) => sum + (p.carsSold || 0), 0);
    
    const totalProfitTarget = relevantPerfs.reduce((sum, p) => sum + (p.quota.profitTarget || 0), 0);
    const totalProfitAchieved = relevantPerfs.reduce((sum, p) => sum + (p.totalProfit || 0), 0);

    return {
      summary: {
        total,
        exceeded,
        onTrack,
        behind,
        notStarted,
        avgAchievement: Math.round(avgAchievement * 100) / 100
      },
      targets: {
        totalCarsTarget,
        totalCarsSold,
        carsAchievementRate: totalCarsTarget > 0 ? (totalCarsSold / totalCarsTarget * 100) : 0,
        totalProfitTarget,
        totalProfitAchieved,
        profitAchievementRate: totalProfitTarget > 0 ? (totalProfitAchieved / totalProfitTarget * 100) : 0
      },
      performanceDistribution: {
        'EXCEEDED': exceeded,
        'ON_TRACK': onTrack,
        'BEHIND': behind,
        'SIGNIFICANTLY_BEHIND': relevantPerfs.filter(p => p.achievementStatus === 'SIGNIFICANTLY_BEHIND').length,
        'NOT_STARTED': notStarted
      }
    };
  },

  // Helper functions for testing
  async simulateQuotaProgress(quotaId, progress) {
    await delay(200);
    const perfIndex = mockPerformances.findIndex(p => p.quotaId === parseInt(quotaId));
    if (perfIndex === -1) {
      throw new Error('Performanse nisu pronađene');
    }

    const performance = mockPerformances[perfIndex];
    const quota = performance.quota;

    // Simulate progress based on percentage
    if (quota.carsTarget) {
      performance.carsSold = Math.floor((quota.carsTarget * progress) / 100);
      performance.carsAchievementPercentage = progress;
    }
    
    if (quota.profitTarget) {
      performance.totalProfit = Math.floor((quota.profitTarget * progress) / 100);
      performance.profitAchievementPercentage = progress;
    }
    
    if (quota.revenueTarget) {
      performance.totalRevenue = Math.floor((quota.revenueTarget * progress) / 100);
      performance.revenueAchievementPercentage = progress;
    }

    performance.overallAchievementPercentage = progress;
    
    // Update achievement status
    if (progress >= 100) {
      performance.achievementStatus = 'EXCEEDED';
    } else if (progress >= 80) {
      performance.achievementStatus = 'ON_TRACK';
    } else if (progress >= 50) {
      performance.achievementStatus = 'BEHIND';
    } else if (progress > 0) {
      performance.achievementStatus = 'SIGNIFICANTLY_BEHIND';
    } else {
      performance.achievementStatus = 'NOT_STARTED';
    }

    performance.lastCalculated = new Date().toISOString();
    
    return performance;
  }
};