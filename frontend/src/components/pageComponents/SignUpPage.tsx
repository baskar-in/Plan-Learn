import { useEffect, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useGoogleLogin, type TokenResponse } from '@react-oauth/google';
import axios from "axios";
import { Divider as AntDivider } from 'antd';

import { AppDispatch, registerUser, RootState } from "../../store";
import { SignUpErrorMsgType } from "../../types";
import { formatLabel, validateForm } from "../../utilities/commonFunction";

import Button from "../baseComponents/Button";
import AuthLayout from "../groupComponents/AuthLayout";
import { EyeCloseIcon, EyeOpenIcon, GoogleIcon } from "../../icons";

const SignUpPage = () => {
    const dispatch = useDispatch<AppDispatch>();
    const navigate = useNavigate();
    const { userInfo } = useSelector((state: RootState) => state.auth);
    const [user, setUser] = useState<TokenResponse | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isOauthLoading, setOauthIsLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    })
    const [errorMsg, setErrorMsg] = useState<SignUpErrorMsgType>({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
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

        console.log(isFormValid, "submit")
        if (isFormValid) {
            signUpUser(formData, setIsLoading);
        } else {
            setErrorMsg((prev) => ({ ...prev, ...errorMsg }));
            setIsLoading(false)
        }
    }
    const signup = useGoogleLogin({
        onSuccess: (codeResponse: TokenResponse) => setUser(codeResponse),
        onError: (error: unknown) => console.log('Login Failed:', error)
    });
    useEffect(() => {
        if (userInfo) {
            navigate('/');
        }
    }, [navigate, userInfo]);
    useEffect(() => {
        if (user) {
            axios.get(`https://www.googleapis.com/oauth2/v1/userinfo?access_token=${user.access_token}`, {
                headers: {
                    Authorization: `Bearer ${user.access_token}`,
                    Accept: 'application/json'
                }
            })
                .then((res) => {
                    signUpUser(res.data, setOauthIsLoading, user.access_token);
                })
                .catch((err) => console.log(err));
        }
        // Runs once per Google sign-in; signUpUser is recreated every render, so it is left out on purpose.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [user]);
    const signUpUser = async (data: { [key: string]: string }, setIsLoading: React.Dispatch<React.SetStateAction<boolean>>, ...rest: string[]) => {
        const { name, email, password, confirmPassword } = data
        const [token] = rest
        if (name && email && token) {
            setIsLoading(true);
            await dispatch(registerUser({ name, email, authType: user?.access_token ? 'oauth' : 'password' }, navigate))
        } else if (name && email && password === confirmPassword) {
            await dispatch(registerUser({ name, email, password, authType: 'password' }, navigate))
        }
        resetField();
        setIsLoading(false);

    }
    const resetField = () => {
        setFormData({
            name: '',
            email: '',
            password: '',
            confirmPassword: ''
        })
        setErrorMsg({
            name: '',
            email: '',
            password: '',
            confirmPassword: ''
        })
    }
    const fieldClass = (hasError: string) => `form-input ${hasError ? '!border-red-400 focus:!ring-red-100' : ''}`;
    return (
        <AuthLayout title="Create your account" subtitle="Start building AI-powered study plans in minutes.">
            <Button
                className='btn-secondary h-11 w-full'
                loading={isOauthLoading}
                icon={<GoogleIcon />}
                onClick={() => {
                    signup();
                }}
            >
                Continue with Google
            </Button>
            <AntDivider plain className="!my-6 !text-xs !text-slate-400">or sign up with email</AntDivider>
            <form noValidate onSubmit={(e) => onSubmitHandler(e)}>
                <div className="mb-3">
                    <label htmlFor="name" className="form-label">Full name</label>
                    <input
                        type="text"
                        id="name"
                        className={fieldClass(errorMsg.name)}
                        name="name"
                        placeholder="Your name"
                        autoComplete={'off'}
                        onChange={(e) => onChangeHandler(e)}
                        value={formData.name}
                    />
                    <small className={"error form-error"}>{errorMsg.name}</small>
                </div>
                <div className="mb-3">
                    <label htmlFor="email" className="form-label">Email</label>
                    <input
                        type="email"
                        id="email"
                        className={fieldClass(errorMsg.email)}
                        name="email"
                        placeholder="you@example.com"
                        autoComplete={'off'}
                        onChange={(e) => onChangeHandler(e)}
                        value={formData.email}
                    />
                    <small className={"error form-error"}>{errorMsg.email}</small>
                </div>
                <div className="mb-3">
                    <label htmlFor="password" className="form-label">Password</label>
                    <div className="relative">
                        <input
                            type={showPassword ? 'text' : 'password'}
                            name={"password"}
                            id={"password"}
                            className={`${fieldClass(errorMsg.password)} pr-11`}
                            placeholder={"At least 6 characters"}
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
                <div className="mb-4">
                    <label htmlFor="confirmPassword" className="form-label">Confirm password</label>
                    <div className="relative">
                        <input
                            type={showConfirmPassword ? 'text' : 'password'}
                            name={"confirmPassword"}
                            id={"confirmPassword"}
                            className={`${fieldClass(errorMsg.confirmPassword)} pr-11`}
                            placeholder={"Re-enter your password"}
                            autoComplete={'off'}
                            onChange={(e) => onChangeHandler(e)}
                            value={formData.confirmPassword}
                        />
                        <button
                            type="button"
                            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-slate-400 hover:text-slate-700"
                            aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        >
                            {showConfirmPassword ? <EyeOpenIcon /> : <EyeCloseIcon />}
                        </button>
                    </div>
                    <small className={"error form-error"}>{errorMsg.confirmPassword}</small>
                </div>
                <Button
                    type='Submit'
                    className='btn-primary h-11 w-full'
                    loading={isLoading}
                    onClick={() => { setIsLoading(true); console.log("click") }}
                >
                    Create account
                </Button>
            </form>
            <p className='mt-6 text-center text-sm text-slate-600'>Already have an account?<NavLink to='/sign-in' className={`-my-2 ms-1 inline-block rounded-md px-1 py-2.5 font-semibold text-brand-700 hover:text-brand-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100`}>Sign in</NavLink></p>
        </AuthLayout>
    )
}

export default SignUpPage
