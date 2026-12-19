const validator = require('validator');

exports.checkEmpty = (fields) => {
    const error = {};
    let isError = false;
    for (const key in fields) {
        const value = fields[key] !== undefined && fields[key] !== null ? String(fields[key]).trim() : "";
        if (validator.isEmpty(value)) {
            error[key] = `${key} is Required`;
            isError = true;
        }
    }
    return { error, isError };
};
