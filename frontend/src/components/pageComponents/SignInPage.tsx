import { useEffect, useState } from "react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { TokenResponse, useGoogleLogin } from "@react-oauth/google";
import axios from "axios";
import { Divider as AntDivider } from 'antd';

import { SignInErrorMsgType } from "../../types";
import { AppDispatch, authUser, RootState } from "../../store";
import { formatLabel, validateForm } from "../../utilities/commonFunction";

import Button from "../baseComponents/Button";
import AuthLayout from "../groupComponents/AuthLayout";
import { EyeCloseIcon, EyeOpenIcon, GoogleIcon } from "../../icons";

const SignInPage = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from || "/"; 
    const { userInfo } = useSelector((state: RootState) => state.auth);
    const [user, setUser] = useState<TokenResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isOauthLoading, setOauthIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    })
    const [errorMsg, setErrorMsg] = useState<SignInErrorMsgType>({
        email: '',
        password: ''
    })
    const onChangeHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
        const name = e.target.name,
            value = e.target.value && e.target.value.trim() || '';

        if (value) {
            const error = validateForm(formData, name, value);
            if (error) {
                setErrorMsg(prev => ({ ...prev, [name]: error }))
            } else {
                setErrorMsg(prev => ({ ...prev, [name]: '' }))
            }
        } else {
            setErrorMsg(prev => ({ ...prev, [name]: `${formatLabel(name)} field is required.` }))
        }
        setFormData(prev => ({ ...prev, [name]: value }))
    }
    const onSubmitHandler = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const errorMsg: { [key: string]: string } = {}
        let isFormValid = true;
        Object.entries(formData).forEach(([name, value]) => {
            value = value.trim();
            if (value) {
                const error = validateForm(formData, name, value);
                if (!isFormValid || error)
                    isFormValid = false;
                errorMsg[name] = error || '';
            } else {
                if (!isFormValid)
                    isFormValid = false;
                errorMsg[name] = `${formatLabel(name)} field is required.`
            }
        });
        if (isFormValid) {
            signInUser(formData, setIsLoading);
        } else {
            setErrorMsg((prev) => ({ ...prev, ...errorMsg }));
            setIsLoading(false)
        }
    }
    const signIn = useGoogleLogin({
        onSuccess: (codeResponse: TokenResponse) => setUser(codeResponse),
        onError: (error: unknown) => console.log('Login Failed:', error)
    });
    useEffect(() => {
        if (userInfo) {
            navigate(from, { replace: true });
        }
    }, [navigate, userInfo, from]);
    useEffect(() => {
        if (user) {
            axios.get(`https://www.googleapis.com/oauth2/v1/userinfo?access_token=${user.access_token}`, {
                headers: {
                    Authorization: `Bearer ${user.access_token}`,
                    Accept: 'application/json'
                }
            })
                .then((res) => {
                    signInUser(res.data, setOauthIsLoading);
                })
                .catch((err) => console.log(err));
        }
        // Runs once per Google sign-in; signInUser is recreated every render, so it is left out on purpose.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);
    const signInUser = async (data: { [key: string]: string }, setIsLoading: React.Dispatch<React.SetStateAction<boolean>>) => {
        const { email, password, picture } = data
        if (email && password) {
            await dispatch(authUser({ email, password }, navigate, from))
        } else if (email && picture) {
            setIsLoading(true);
            await dispatch(authUser({ email }, navigate, from, picture));
        }
        resetField();
        setIsLoading(false);
    }
    const resetField = () => {
        setFormData({
            email: '',
            password: '',
        })
        setErrorMsg({
            email: '',
            password: '',
        })
    }
    return (
        <AuthLayout title="Welcome back" subtitle="Sign in to continue to your study plans.">
            <Button
                className='btn-secondary h-11 w-full'
                loading={isOauthLoading}
                icon={<GoogleIcon />}
                onClick={() => {
                    signIn();
                }}
            >
                Continue with Google
            </Button>
            <AntDivider plain className="!my-6 !text-xs !text-slate-400">or sign in with email</AntDivider>
            <form noValidate onSubmit={(e) => onSubmitHandler(e)}>
                <div className="mb-3">
                    <label htmlFor="email" className="form-label">Email</label>
                    <input
                        type="email"
                        id="email"
                        className={`form-input ${errorMsg.email ? '!border-red-400 focus:!ring-red-100' : ''}`}
                        name="email"
                        placeholder="you@example.com"
                        autoComplete={'off'}
                        onChange={(e) => onChangeHandler(e)}
                        value={formData.email}
                    />
                    <small className={"error form-error"}>{errorMsg.email}</small>
                </div>
                <div className="mb-4">
                    <label htmlFor="password" className="form-label">Password</label>
                    <div className="relative">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            name={"password"}
                            id={"password"}
                            className={`form-input pr-11 ${errorMsg.password ? '!border-red-400 focus:!ring-red-100' : ''}`}
                            placeholder={"Enter your password"}
                            autoComplete={'off'}
                            onChange={(e) => onChangeHandler(e)}
                            value={formData.password}
                        />
                        <button
                            type="button"
                            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 hover:text-slate-700"
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            onClick={() => setShowPassword(!showPassword)}
                        >
                            {showPassword ? <EyeOpenIcon /> : <EyeCloseIcon />}
                        </button>
                    </div>
                    <small className={"error form-error"}>{errorMsg.password}</small>
                </div>
                <Button
                    type='Submit'
                    className='btn-primary h-11 w-full'
                    loading={isLoading}
                    onClick={() => setIsLoading(true)}
                >
                    Sign in
                </Button>
            </form>
            <p className='mt-6 text-center text-sm text-slate-600'>Don't have an account?<NavLink to='/sign-up' className={`-my-2 ms-1 inline-block rounded-md px-1 py-2.5 font-semibold text-brand-700 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100`}>Sign up</NavLink></p>
        </AuthLayout>
    )
}

export default SignInPage
