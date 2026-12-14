import {randomBytes,pbkdf2Sync} from 'node:crypto'
import {readFileSync} from 'node:fs'
const salt=randomBytes(16).toString('hex'),password=readFileSync(0,'utf8').trimEnd()
if(password.length<14)throw Error('Use at least 14 characters')
console.log(salt+'.'+pbkdf2Sync(password,salt,100000,32,'sha256').toString('base64'))
