"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Loader2, Mail } from "lucide-react"
import { api, APIError } from "@/lib/api"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

const forgotSchema = z.object({
	email: z.string().min(1, "Электронная почта обязательна").email("Некорректный формат почты"),
})

type ForgotFormData = {
	email: string
}

export default function ForgotPasswordPage() {
	const router = useRouter()
	const [isLoading, setIsLoading] = useState(false)
	const [errorMsg, setErrorMsg] = useState("")
	const [successMsg, setSuccessMsg] = useState("")

	const {
		register,
		handleSubmit,
		formState: { errors },
	} = useForm<ForgotFormData>({
		resolver: zodResolver(forgotSchema),
		defaultValues: {
			email: "",
		}
	})

	const onSubmit = async (data: ForgotFormData) => {
		setIsLoading(true)
		setErrorMsg("")
		setSuccessMsg("")

		try {
			await api.forgotPassword(data.email)
			setSuccessMsg("Инструкции по сбросу пароля отправлены на вашу почту, если аккаунт существует.")
		} catch (err: any) {
			setErrorMsg(err.message || "Произошла ошибка при отправке запроса")
		} finally {
			setIsLoading(false)
		}
	}

	return (
		<main className="min-h-screen bg-background flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
			<div className="absolute top-0 left-1/4 w-96 h-96 bg-muted/20 rounded-full filter blur-3xl pointer-events-none" />
			<div className="absolute bottom-0 right-1/4 w-96 h-96 bg-muted/20 rounded-full filter blur-3xl pointer-events-none" />

			<div className="absolute top-6 left-6 z-10">
				<Link
					href="/auth"
					className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors"
				>
					<ArrowLeft className="w-4 h-4" />
					<span>Назад</span>
				</Link>
			</div>

			<div className="sm:mx-auto sm:w-full sm:max-w-md z-10 px-4">
				<div className="text-center mb-8">
					<Link href="/" className="text-2xl font-bold tracking-tight text-foreground">
						ContentUp
					</Link>
					<h2 className="mt-2 text-xl font-bold text-foreground">Восстановление пароля</h2>
					<p className="mt-1 text-sm text-muted-foreground">
						Введите ваш email для получения ссылки на сброс пароля
					</p>
				</div>

				<div className="bg-card border border-border rounded-3xl shadow-xl p-8 sm:p-10">
					{errorMsg && (
						<div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-xs text-red-500 font-semibold text-center">
							{errorMsg}
						</div>
					)}
					{successMsg && (
						<div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-2xl text-xs text-green-500 font-semibold text-center">
							{successMsg}
						</div>
					)}

					<form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
						<div>
							<label className="block text-sm font-semibold text-foreground mb-1.5">
								Электронная почта
							</label>
							<div className="relative">
								<input
									type="email"
									{...register("email")}
									placeholder="you@example.com"
									className={`w-full pl-11 pr-4 py-3 bg-muted/50 border rounded-2xl text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 transition-all ${
										errors.email
											? 'border-red-500/50 focus:ring-red-500/20 focus:border-red-500'
											: 'border-border focus:ring-ring/50 focus:border-border'
									}`}
								/>
								<div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-muted-foreground/40">
									<Mail className="w-4 h-4" />
								</div>
							</div>
							{errors.email && (
								<p className="mt-1.5 text-xs text-red-500 font-medium">{errors.email.message}</p>
							)}
						</div>

						<button
							type="submit"
							disabled={isLoading}
							className="w-full flex items-center justify-center gap-2 bg-foreground text-background py-3.5 px-4 rounded-full font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50 mt-6"
						>
							{isLoading ? (
								<Loader2 className="w-4 h-4 animate-spin" />
							) : (
								"Отправить ссылку"
							)}
						</button>
					</form>
				</div>
			</div>
		</main>
	)
}
