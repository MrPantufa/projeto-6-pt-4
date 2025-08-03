// src/pages/Delivery.js
import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { clearCart } from '../store/cartSlice';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import styled from 'styled-components';

const Container = styled.div`
  padding: 2rem;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const Label = styled.label`
  font-weight: bold;
`;

const Input = styled.input`
  padding: 0.75rem;
  border: 1px solid ${p => p.theme.colors.primary};
  border-radius: 4px;
  font-size: 1rem;
`;

const SubmitButton = styled.button`
  background: ${p => p.theme.colors.primary};
  color: #fff;
  border: none;
  padding: 0.75rem 1.5rem;
  font-size: 1rem;
  border-radius: 9999px;
  cursor: pointer;
  align-self: flex-start;
`;

const ErrorMessage = styled.p`
  color: red;
`;

// === nosso overlay e drawer ===

const Overlay = styled.div`
  position: fixed;
  top: 0; left: 0;
  width: 100%; height: 100%;
  background: rgba(0,0,0,0.5);
  z-index: 1000;
`;

const Drawer = styled.div`
  position: fixed;
  top: 0; right: 0;
  width: 350px; height: 100%;
  background: ${p => p.theme.colors.primary};
  padding: 2rem;
  display: flex;
  flex-direction: column;
  z-index: 1001;
  overflow-y: auto;
`;

const DrawerTitle = styled.h2`
  color: #fff;
  margin-top: 0;
`;

const DrawerText = styled.p`
  color: #fff;
  line-height: 1.4;
`;

const CloseButton = styled.button`
  margin-top: auto;
  background: #fff;
  color: ${p => p.theme.colors.primary};
  border: none;
  padding: 0.75rem;
  border-radius: 9999px;
  cursor: pointer;
  font-weight: bold;
`;

export default function Delivery() {
  const items = useSelector(state => state.cart.items);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [receiver, setReceiver] = useState('');
  const [address, setAddress] = useState({
    description: '',
    city: '',
    zipCode: '',
    number: '',
    complement: ''
  });
  const [payment, setPayment] = useState({
    card: {
      name: '', number: '', code: '', expires: { month: '', year: '' }
    }
  });
  const [error, setError] = useState(null);
  const [orderId, setOrderId] = useState(null);

  const handleSubmit = async e => {
    e.preventDefault();
    setError(null);

    const payload = {
      products: items.map(i => ({
        id: i.id,
        price: i.price,
        quantity: i.quantity
      })),
      delivery: {
        receiver,
        address: {
          description: address.description,
          city: address.city,
          zipCode: address.zipCode,
          number: Number(address.number),
          complement: address.complement
        }
      },
      payment
    };

    try {
      const res = await axios.post(
        'https://ebac-fake-api.vercel.app/api/efood/checkout',
        payload
      );
      setOrderId(res.data.orderId);
      dispatch(clearCart());
    } catch (err) {
      setError(err.response?.data?.message || 'Não foi possível concluir o pedido.');
    }
  };

  return (
    <>
      {/* conteúdo da página */}
      <Container>
        <h1>Finalizar Entrega</h1>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        <Form onSubmit={handleSubmit}>
          <div>
            <Label>Nome do Recebedor:</Label>
            <Input
              placeholder="Nome completo"
              value={receiver}
              onChange={e => setReceiver(e.target.value)}
              required
            />
          </div>
          <div>
            <Label>Endereço (rua, número, complemento):</Label>
            <Input
              placeholder="Rua, número, complemento..."
              value={address.description}
              onChange={e =>
                setAddress({ ...address, description: e.target.value })
              }
              required
            />
          </div>
          <div>
            <Label>Cidade:</Label>
            <Input
              placeholder="Cidade"
              value={address.city}
              onChange={e =>
                setAddress({ ...address, city: e.target.value })
              }
              required
            />
          </div>
          <div>
            <Label>CEP:</Label>
            <Input
              placeholder="00000-000"
              value={address.zipCode}
              onChange={e =>
                setAddress({ ...address, zipCode: e.target.value })
              }
              required
            />
          </div>
          <div>
            <Label>Número:</Label>
            <Input
              placeholder="Número"
              type="number"
              value={address.number}
              onChange={e =>
                setAddress({ ...address, number: e.target.value })
              }
              required
            />
          </div>
          <div>
            <Label>Complemento:</Label>
            <Input
              placeholder="Complemento"
              value={address.complement}
              onChange={e =>
                setAddress({ ...address, complement: e.target.value })
              }
            />
          </div>
          {/* mantenha aqui seus campos de payment */}
          <SubmitButton type="submit">Concluir Pedido</SubmitButton>
        </Form>
      </Container>

      {/* quando tiver orderId, sobreponha o overlay + drawer */}
      {orderId && (
        <>
          <Overlay />
          <Drawer>
            <DrawerTitle>Pedido realizado – {orderId}</DrawerTitle>
            <DrawerText>
              Estamos felizes em informar que seu pedido já está em
              processo de preparação e, em breve, será entregue no
              endereço fornecido.
            </DrawerText>
            <DrawerText>
              Gostaríamos de ressaltar que nossos entregadores não estão
              autorizados a realizar cobranças extras.
            </DrawerText>
            <DrawerText>
              Lembre-se da importância de higienizar as mãos após o
              recebimento do pedido, garantindo assim sua segurança e
              bem-estar durante a refeição.
            </DrawerText>
            <DrawerText>
              Esperamos que desfrute de uma deliciosa e agradável
              experiência gastronômica. Bom apetite!
            </DrawerText>
            <CloseButton onClick={() => navigate('/')}>
              Concluir
            </CloseButton>
          </Drawer>
        </>
      )}
    </>
  );
}
