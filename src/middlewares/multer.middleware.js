import multer from "multer";

//copy this code always from multer bez we have made this simpler but there is much more on docs//
//saving hte file on local storage//
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null,"./public/temp")
  },
  filename: function (req, file, cb) {
    
    cb(null, file.originalname)
  }
})

export const upload = multer({
     storage: storage 
    })