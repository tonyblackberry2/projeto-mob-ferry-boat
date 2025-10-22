import { Box, CircularProgress, Typography } from '@mui/material'

const LoadingScreen = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <Box className="text-center">
        <CircularProgress size={60} className="mb-4" />
        <Typography variant="h6" className="text-gray-600">
          Carregando...
        </Typography>
      </Box>
    </div>
  )
}

export default LoadingScreen
