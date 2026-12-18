export const createUserValidationSchema={
    username:{
        notEmpty:{
            errorMessage:"username must not be empty"
        },
        isLength:{
            options:{min:3,max:12},
            errorMessage:"username must be between 3 and 12 characters"
        },
        isString:{
            errorMessage:"user name must be in string"
        }
    },
   

password:{
    notEmpty:{
        errorMessage:"password must not be empty"
    }
}
}
    