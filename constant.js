
require('dotenv').config();
const  langEnum = {
    TMR: process.env.NLS_APP_KEY_TMR,
    YD: process.env.NLS_APP_KEY_YD,
    KND: process.env.NLS_APP_KEY_KND,
    DNY: process.env.NLS_APP_KEY_DNY,
    TLG: process.env.NLS_APP_KEY_TLG,
    MLD: process.env.NLS_APP_KEY_MLD,
    WRD: process.env.NLS_APP_KEY_WRD,
    EN: process.env.NLS_APP_KEY_EN,
}
module.exports = {
    langEnum
}