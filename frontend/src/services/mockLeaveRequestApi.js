// Mock data for leave requests testing
export const mockLeaveRequests = [
  {
    id: 1,
    requester: {
      id: 101,
      fullName: "Marko Petrović",
      email: "marko.petrovic@autosalon.hr",
      employeeId: "EMP001",
      role: "SALESPERSON"
    },
    startDate: "2024-12-23",
    endDate: "2024-12-30",
    requestReason: "Božićni odmor s obitelji",
    status: "APPROVED",
    approvedBy: {
      id: 1,
      fullName: "Admin Adminović",
      email: "admin@autosalon.hr"
    },
    rejectionReason: null,
    requestedAt: "2024-11-15T10:00:00",
    respondedAt: "2024-11-16T09:30:00",
    totalDays: 8
  },
  {
    id: 2,
    requester: {
      id: 102,
      fullName: "Ana Kovač",
      email: "ana.kovac@autosalon.hr",
      employeeId: "EMP002",
      role: "DEALERSHIP_MANAGER"
    },
    startDate: "2025-01-15",
    endDate: "2025-01-19",
    requestReason: "Godišnji odmor",
    status: "APPROVED",
    approvedBy: {
      id: 1,
      fullName: "Admin Adminović",
      email: "admin@autosalon.hr"
    },
    rejectionReason: null,
    requestedAt: "2024-12-01T14:20:00",
    respondedAt: "2024-12-02T11:15:00",
    totalDays: 5
  },
  {
    id: 3,
    requester: {
      id: 103,
      fullName: "Petra Novak",
      email: "petra.novak@autosalon.hr",
      employeeId: "EMP003",
      role: "SALESPERSON"
    },
    startDate: "2025-02-10",
    endDate: "2025-02-14",
    requestReason: "Zimski odmor",
    status: "PENDING",
    approvedBy: null,
    rejectionReason: null,
    requestedAt: "2025-01-20T09:15:00",
    respondedAt: null,
    totalDays: 5
  },
  {
    id: 4,
    requester: {
      id: 104,
      fullName: "Ivan Jurić",
      email: "ivan.juric@autosalon.hr",
      employeeId: "EMP004",
      role: "REGIONAL_MANAGER"
    },
    startDate: "2025-03-01",
    endDate: "2025-03-07",
    requestReason: "Obiteljska obveza",
    status: "PENDING",
    approvedBy: null,
    rejectionReason: null,
    requestedAt: "2025-01-25T16:45:00",
    respondedAt: null,
    totalDays: 7
  },
  {
    id: 5,
    requester: {
      id: 105,
      fullName: "Luka Babić",
      email: "luka.babic@autosalon.hr",
      employeeId: "EMP005",
      role: "SALESPERSON"
    },
    startDate: "2024-12-15",
    endDate: "2024-12-22",
    requestReason: "Godišnji odmor",
    status: "DENIED",
    approvedBy: {
      id: 102,
      fullName: "Ana Kovač",
      email: "ana.kovac@autosalon.hr"
    },
    rejectionReason: "U tom periodu imamo puno posla zbog blagdana. Molim odaberite drugi termin.",
    requestedAt: "2024-11-10T13:20:00",
    respondedAt: "2024-11-12T10:00:00",
    totalDays: 8
  },
  {
    id: 6,
    requester: {
      id: 106,
      fullName: "Marija Horvat",
      email: "marija.horvat@autosalon.hr",
      employeeId: "EMP006",
      role: "SALESPERSON"
    },
    startDate: "2025-05-01",
    endDate: "2025-05-03",
    requestReason: "Produženi vikend",
    status: "PENDING",
    approvedBy: null,
    rejectionReason: null,
    requestedAt: "2025-02-15T08:45:00",
    respondedAt: null,
    totalDays: 3
  },
  {
    id: 7,
    requester: {
      id: 107,
      fullName: "Tomislav Šarić",
      email: "tomislav.saric@autosalon.hr",
      employeeId: "EMP007",
      role: "DEALERSHIP_MANAGER"
    },
    startDate: "2025-04-15",
    endDate: "2025-04-20",
    requestReason: "Proljetni odmor",
    status: "PENDING",
    approvedBy: null,
    rejectionReason: null,
    requestedAt: "2025-02-01T11:30:00",
    respondedAt: null,
    totalDays: 6
  },
  {
    id: 8,
    requester: {
      id: 108,
      fullName: "Ivana Matić",
      email: "ivana.matic@autosalon.hr",
      employeeId: "EMP008",
      role: "REGIONAL_MANAGER"
    },
    startDate: "2025-06-10",
    endDate: "2025-06-20",
    requestReason: "Ljetni odmor s djecom",
    status: "APPROVED",
    approvedBy: {
      id: 1,
      fullName: "Admin Adminović",
      email: "admin@autosalon.hr"
    },
    rejectionReason: null,
    requestedAt: "2025-01-30T12:00:00",
    respondedAt: "2025-02-01T14:20:00",
    totalDays: 11
  },
  {
    id: 9,
    requester: {
      id: 109,
      fullName: "Stjepan Kralj",
      email: "stjepan.kralj@autosalon.hr",
      employeeId: "EMP009",
      role: "DEALERSHIP_MANAGER"
    },
    startDate: "2025-07-15",
    endDate: "2025-07-25",
    requestReason: "Ljetni odmor",
    status: "PENDING",
    approvedBy: null,
    rejectionReason: null,
    requestedAt: "2025-03-01T15:30:00",
    respondedAt: null,
    totalDays: 11
  },
  {
    id: 10,
    requester: {
      id: 110,
      fullName: "Kristina Vuković",
      email: "kristina.vukovic@autosalon.hr",
      employeeId: "EMP010",
      role: "SALESPERSON"
    },
    startDate: "2025-08-05",
    endDate: "2025-08-09",
    requestReason: "Kratki ljetni odmor",
    status: "PENDING",
    approvedBy: null,
    rejectionReason: null,
    requestedAt: "2025-03-10T09:00:00",
    respondedAt: null,
    totalDays: 5
  }
];

export const mockLeaveSummary = {
  totalLeaveDays: 20,
  usedLeaveDays: 5,
  remainingLeaveDays: 15
};

export const mockUserProfiles = {
  101: { ...mockLeaveRequests[0].requester, annualLeaveDays: 20, usedLeaveDays: 8 },
  102: { ...mockLeaveRequests[1].requester, annualLeaveDays: 22, usedLeaveDays: 5 },
  103: { ...mockLeaveRequests[2].requester, annualLeaveDays: 20, usedLeaveDays: 0 },
  104: { ...mockLeaveRequests[3].requester, annualLeaveDays: 25, usedLeaveDays: 0 },
  105: { ...mockLeaveRequests[4].requester, annualLeaveDays: 20, usedLeaveDays: 0 },
  106: { ...mockLeaveRequests[5].requester, annualLeaveDays: 20, usedLeaveDays: 0 },
  107: { ...mockLeaveRequests[6].requester, annualLeaveDays: 22, usedLeaveDays: 5 },
  108: { ...mockLeaveRequests[7].requester, annualLeaveDays: 25, usedLeaveDays: 11 },
  109: { ...mockLeaveRequests[8].requester, annualLeaveDays: 22, usedLeaveDays: 0 },
  110: { ...mockLeaveRequests[9].requester, annualLeaveDays: 20, usedLeaveDays: 0 }
};

// Mock API functions
export const mockLeaveRequestApi = {
  // Get all leave requests with pagination
  getLeaveRequests: (page = 0, size = 10) => {
    const start = page * size;
    const end = start + size;
    const paginatedData = mockLeaveRequests.slice(start, end);
    
    return Promise.resolve({
      content: paginatedData,
      totalElements: mockLeaveRequests.length,
      totalPages: Math.ceil(mockLeaveRequests.length / size),
      size: size,
      number: page
    });
  },

  // Get user's own requests
  getMyLeaveRequests: (userId = 101) => {
    const userRequests = mockLeaveRequests.filter(req => req.requester.id === userId);
    return Promise.resolve(userRequests);
  },

  // Get pending requests for manager
  getPendingRequests: () => {
    const pendingRequests = mockLeaveRequests.filter(req => req.status === 'PENDING');
    return Promise.resolve(pendingRequests);
  },

  // Get leave request by ID
  getLeaveRequestById: (id) => {
    const request = mockLeaveRequests.find(req => req.id === parseInt(id));
    return request ? Promise.resolve(request) : Promise.reject(new Error('Request not found'));
  },

  // Get leave summary
  getLeaveSummary: (userId = 101) => {
    const userProfile = mockUserProfiles[userId];
    if (userProfile) {
      return Promise.resolve({
        totalLeaveDays: userProfile.annualLeaveDays,
        usedLeaveDays: userProfile.usedLeaveDays,
        remainingLeaveDays: userProfile.annualLeaveDays - userProfile.usedLeaveDays
      });
    }
    return Promise.resolve(mockLeaveSummary);
  },

  // Create leave request
  createLeaveRequest: (requestData) => {
    const newRequest = {
      id: mockLeaveRequests.length + 1,
      requester: mockUserProfiles[101], // Default to first user
      ...requestData,
      status: 'PENDING',
      approvedBy: null,
      rejectionReason: null,
      requestedAt: new Date().toISOString(),
      respondedAt: null,
      totalDays: Math.ceil((new Date(requestData.endDate) - new Date(requestData.startDate)) / (1000 * 60 * 60 * 24)) + 1
    };
    
    mockLeaveRequests.unshift(newRequest); // Add to beginning
    return Promise.resolve(newRequest);
  },

  // Approve leave request
  approveLeaveRequest: (id) => {
    const request = mockLeaveRequests.find(req => req.id === parseInt(id));
    if (request) {
      request.status = 'APPROVED';
      request.approvedBy = { id: 1, fullName: "Admin Adminović", email: "admin@autosalon.hr" };
      request.respondedAt = new Date().toISOString();
      return Promise.resolve(request);
    }
    return Promise.reject(new Error('Request not found'));
  },

  // Deny leave request
  denyLeaveRequest: (id, rejectionReason) => {
    const request = mockLeaveRequests.find(req => req.id === parseInt(id));
    if (request) {
      request.status = 'DENIED';
      request.approvedBy = { id: 1, fullName: "Admin Adminović", email: "admin@autosalon.hr" };
      request.rejectionReason = rejectionReason;
      request.respondedAt = new Date().toISOString();
      return Promise.resolve(request);
    }
    return Promise.reject(new Error('Request not found'));
  }
};