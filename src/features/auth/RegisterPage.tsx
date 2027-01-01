import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  registerSchema,
  type RegisterFormData,
} from "../../lib/validations/auth.schema";
import { signUp } from "./authService";
import { toast } from "sonner";

function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  async function handleRegister(values: RegisterFormData) {
    try {
      await signUp(values.email, values.password);

      toast.success("Account created successfully!");

      reset();
    } catch (error) {
      console.error("Registration failed", error);
      toast.error("Registration failed", {
        description: "Please check your details and try again.",
      });
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center">
      <form onSubmit={handleSubmit(handleRegister)}>
        <input type="text" placeholder="Full name" {...register("name")} />
        {errors.name && <p>{errors.name.message}</p>}

        <input
          type="email"
          placeholder="Email address"
          {...register("email")}
        />
        {errors.email && <p>{errors.email.message}</p>}

        <input
          type="password"
          placeholder="Password"
          {...register("password")}
        />
        {errors.password && <p>{errors.password.message}</p>}

        <button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Register"}
        </button>
      </form>
    </main>
  );
}

export default RegisterPage;
