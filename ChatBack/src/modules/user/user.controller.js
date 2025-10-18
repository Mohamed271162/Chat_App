import { userModel } from "../../../DB/models/user.model.js"
import { generateToken } from "../../utils/generationToken.js"
import pkg from 'bcrypt'

export const signUp = async (req, res, next) => {
    const {
        userName,
        email,
        password,
        age,
        gender,
        phoneNumber,
        address,
        role,
    } = req.body
    // email check
    const isEmailDuplicate = await userModel.findOne({ email })
    if (isEmailDuplicate) {
        return next(new Error('email is already exist', { cause: 400 }))
    }
    const token = generateToken({
        payload: {
            email,
            userName,
        },
        signature: process.env.CONFIRMATION_EMAIL_TOKEN,
        expiresIn: '1h',

    })
    const hashedpassword = pkg.hashSync(password, +process.env.SALT_ROUNDS)


    // hash password => from hooks
    const user = new userModel({
        userName,
        email,
        password: hashedpassword,
        age,
        gender,
        phoneNumber,
        address,
        role,
    })
    const savedUser = await user.save()
    res.status(201).json({ message: 'Done', savedUser })
}

export const logIn = async (req, res, next) => {
    const { email, password } = req.body
    const user = await userModel.findOne({ email })

    if (!user) {
        return next(new Error('invalid login credentials1', { cause: 400 }))
    }
    const isPassMatch = pkg.compareSync(password, user.password)
    console.log(isPassMatch);

    if (!isPassMatch) {
        return next(new Error('invalid login credentials2', { cause: 400 }))
    }

    const token = generateToken({
        payload: {
            email,
            id: user._id,
            role: user.role,
            userName: user.userName,
        },
        signature: process.env.SIGN_IN_TOKEN_SECRET,
        expiresIn: '1h',
    })

    const userUpdated = await userModel.findOneAndUpdate(
        { email },
        {
            token,
            status: 'Online',
        },
        {
            new: true,
        },
    )
    res.status(200).json({
        message: 'Done',
        access_Token: token,
        refresh_Token: token, // لو مش عامل refresh سيبه نفس التوكن مؤقتًا
        user: userUpdated
    })

}

export const userList = async (req, res, next) => {
  console.log("authUser =>", req.authUser);
  const users = await userModel
    .find({ _id: { $ne: req.authUser?._id } })
    .select('userName email profilePicture status');

  res.status(200).json({ message: "Done", users });
};

