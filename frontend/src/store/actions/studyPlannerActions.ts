import { AxiosError } from "axios";
import { toast } from "react-toastify";
import { NavigateFunction } from 'react-router-dom';
import { axios, getError } from "../../lib";

import { AddPlannerDataType, PlannerResponseDataType } from "../../types";

import { getAddStudyPlanConfig, getGenerateStudyPlanConfig, getStudyPlanInfoConfig, getStudyPlanListConfig, getStudyPlanOverLappingConfig } from "../../lib/requests/studyPlanner";
import { AppDispatch, getGenerateStudyPlanDispatch, getStudyPlanInfoDispatch, getStudyPlanListDispatch, RootState, setAddPlanLoading, setGenerateStudyPlanLoading, setStudyPlanInfoLoading, setStudyPlanListLoading } from "..";

// Generates a plan through the backend, which calls Gemini (the API key never reaches the browser).
export const getGenerateStudyPlan = (planInput: AddPlannerDataType, formDate: { dateRange: string[], schedule: string[], timeRange: string[], userId: string | null }) => {
    return async (dispatch: AppDispatch) => {
        dispatch(setGenerateStudyPlanLoading(true));
        try {
            if (formDate.userId) {
                const data = {
                    userId: formDate.userId,
                    dateRange: formDate.dateRange,
                    schedule: formDate.schedule,
                    timeRange: formDate.timeRange,
                }
                const isOverlapping = await isStudyPlanOverLapping(data);
                if (isOverlapping) {
                    return;
                }
            }
            const { url } = getGenerateStudyPlanConfig();
            const res = await axios.post(url, planInput, { timeout: 90000 });
            dispatch(getGenerateStudyPlanDispatch(res.data.response));
            toast.success("Study plan generated successfully");
        } catch (error) {
            toast.error(getError(error));
        } finally {
            dispatch(setGenerateStudyPlanLoading(false));
        }
    };
};
const isStudyPlanOverLapping = async (data: { dateRange: string[], schedule: string[], timeRange: string[], userId: string }) => {
    try {
        const { url } = getStudyPlanOverLappingConfig();
        const res = await axios.post(url, data);
        if (res.status === 200) {
            return false;
        } else {
            toast.error(res.data?.message || "");
            return true;
        }
    } catch (error) {
        toast.error(getError(error));
        return true;
    }
}

// Quiet overlap check for the Create plan form: returns a message if the times clash
// with one of the user's saved plans, or '' if they don't (or the check fails).
export const checkStudyPlanOverlap = async (data: { dateRange: string[], schedule: string[], timeRange: string[] }) => {
    try {
        const { url } = getStudyPlanOverLappingConfig();
        await axios.post(url, data);
        return '';
    } catch (error) {
        if (error instanceof AxiosError && error.response?.status === 400) {
            return 'This overlaps the time of one of your saved plans. Change the dates, time or days.';
        }
        return '';
    }
};

export const addStudyPlan = (data: Omit<PlannerResponseDataType, "significance" | "applications" | "learningObjectives" | "adjustments">, navigate: NavigateFunction) => {
    return async (dispatch: AppDispatch) => {
        dispatch(setAddPlanLoading(true));
        try {
            const { url } = getAddStudyPlanConfig();
            const res = await axios.post(url, data);
            toast.success(res.data?.message || "Study plan added successfully");
            navigate('/my-plans')
            if (res.status === 201) dispatch(getGenerateStudyPlanDispatch({}));
        } catch (error) {
            toast.error(getError(error));
        } finally {
            dispatch(setAddPlanLoading(false));
        }
    };
};

export const getStudyPlanList = (id: string) => {
    return async (dispatch: AppDispatch) => {
        dispatch(setStudyPlanListLoading(true));
        try {
            const { url } = getStudyPlanListConfig(id);
            const res = await axios.get(url);
            if (res.status === 200 && res?.data?.response) {
                dispatch(getStudyPlanListDispatch(res.data.response));
            }
        } catch (error) {
            toast.error(getError(error));
        } finally {
            dispatch(setStudyPlanListLoading(false));
        }
    };
}

export const getStudyPlanInfo = (id: string, navigate?: NavigateFunction) => {
    return async (dispatch: AppDispatch) => {
        dispatch(setStudyPlanInfoLoading(true));
        try {
            if (navigate) navigate(`/my-plans/${id}`);
            const { url } = getStudyPlanInfoConfig(id);
            const res = await axios.get(url);
            if (res.status === 200 && res?.data?.response) dispatch(getStudyPlanInfoDispatch(res.data.response));
        } catch (error) {
            toast.error(getError(error));
        } finally {
            dispatch(setStudyPlanInfoLoading(false));
        }
    };
}

export const updateActivity = (params: { id: string }, data: { isComplete: boolean }, setStatus: React.Dispatch<React.SetStateAction<string>>) => {
    return async () => {
        try {
            const { url } = getStudyPlanInfoConfig(params?.id);
            const res = await axios.put(url, data);
            if (res.status === 200 && res?.data?.response?.studyPlanStatus) {
                setStatus(res.data.response.studyPlanStatus);
                toast.success(res.data?.message || "Activity updated successfully.");
            }
        } catch (error) {
            toast.error(getError(error));
        }
    };
}

export const deleteStudyPlan = (id: string, navigate?: NavigateFunction) => {
    return async (dispatch: AppDispatch, getState: () => RootState) => {
        if (navigate) dispatch(setStudyPlanInfoLoading(true));
        try {
            const userId = getState()?.auth?.userInfo?.id || '';
            if (!userId) throw new Error("User ID not found");
            const { url } = getStudyPlanInfoConfig(id);
            const res = await axios.delete(url);
            if (navigate) {
                navigate('/my-plans')
            } else {
                dispatch(setStudyPlanListLoading(true));
                dispatch(getStudyPlanListDispatch([]));
                dispatch(getStudyPlanList(userId));
            }
            if (res.status === 200) toast.success(res.data?.message || "Study plan deleted successfully.");
        } catch (error) {
            toast.error(getError(error));
        } finally {
            if (navigate) dispatch(setStudyPlanInfoLoading(false));
        }
    };
}