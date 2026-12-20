export type SignInErrorMsgType = {
    email: string;
    password: string;
}

export type SignUpErrorMsgType = SignInErrorMsgType & {
    name: string;
    confirmPassword: string;
}

export type UserInfoSliceType = {
    isLoading: boolean;
    userInfo: {
        id: string;
        name: string;
        email: string;
        picture?: string;
    } | null;
}

export type AddPlannerDataType = {
    topic: string;
    goal?: string;
    level: string;
    dateRange: string[];
    timeRange: string[];
    schedule: string[];
}

// One study session inside a day of a plan. Saved plans add _id and the completion fields.
export type PlanActivity = {
    _id?: string;
    time: string;
    type: string;
    activity: string;
    isComplete?: boolean;
    isDisable?: boolean;
};

export type PlanDay = {
    _id?: string;
    date: string;
    activities: PlanActivity[];
};

// A saved plan's activities always have an id and completion flags.
export type SavedPlanActivity = PlanActivity & { _id: string; isComplete: boolean; isDisable: boolean };
export type SavedPlanDay = Omit<PlanDay, 'activities'> & { activities: SavedPlanActivity[] };

export type PlanResource = {
    title?: string;
    author?: string;
    platform?: string;
    courseTitle?: string;
    link?: string;
    description: string;
};

// Resources grouped by kind: books, onlineCourses, videosAndDocumentaries, articlesAndJournals.
export type LearningResourcesType = Record<string, PlanResource[]>;

// The JSON Gemini returns. Every part is optional because the AI can leave things out.
export type GeneratedStudyPlan = {
    personalizedStudyPlan?: {
        userProfile?: {
            levelOfExpertise?: string;
            studyDuration?: string;
            studyDays?: string[];
            studyTime?: string;
            totalTimeCommitment?: string;
        };
        topicOverview?: {
            topic?: string;
            significance?: string;
            applications?: string[];
        };
        learningObjectives?: string[];
        studySchedule?: { dayOverview?: PlanDay[] };
        learningResources?: LearningResourcesType;
        assessment?: { methods?: string[]; frequency?: string };
        adjustments?: { guidance?: string[] };
    };
};

export type PlannerResponseDataType = {
    userId?: string;
    topic: string;
    levelOfExpertise: string;
    studyDuration: string;
    studyTime: string;
    studyDays: string[];
    totalTimeCommitment: string;
    significance: string;
    applications: string[];
    learningObjectives: string[];
    dayOverview: PlanDay[];
    learningResources: LearningResourcesType;
    assessment: {
        methods: string[];
        frequency: string;
    },
    adjustments: string[];
}

export type DataListType = {
    _id: string;
    levelOfExpertise: string;
    studyDuration: string;
    studyTime: string;
    studyDays: string[];
    studyPlanStatus: string;
    topic: string;
    totalTimeCommitment: string;
    createdAt: Date;
    // Added by the list API; optional so older API responses still work.
    progress?: { completed: number; total: number };
    nextSession?: { date: string; time: string; isOverdue: boolean } | null;
}[]

export type InfoDataType = {
    _id: string;
    topic: string;
    levelOfExpertise: string;
    studyDuration: string;
    studyTime: string;
    studyDays: string[];
    totalTimeCommitment: string;
    dayOverview: SavedPlanDay[];
    learningResources: LearningResourcesType;
    assessment: {
        methods: string[];
    };
    studyPlanStatus: string;
}

export type ApiErrorResponse = {
    message?: string;
    exception?: string;
}